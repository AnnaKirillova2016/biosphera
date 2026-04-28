import express from 'express';
import mqttService from '../services/mqttService.js';
import { getConnection } from '../config/database.js';
import dns from 'dns';
import { promisify } from 'util';

const router = express.Router();
const dnsLookup = promisify(dns.lookup);

// Функция для резолва хоста
async function resolveHostname(hostname) {
    try {
        const result = await dnsLookup(hostname);
        return {
            hostname,
            ip: result.address,
            family: result.family === 4 ? 'IPv4' : 'IPv6',
            resolved: true
        };
    } catch (error) {
        return {
            hostname,
            ip: null,
            error: error.message,
            resolved: false
        };
    }
}

// Получить статус MQTT подключения с резолвом хоста
router.get('/status', async (req, res) => {
    try {
        const info = mqttService.getConnectionInfo();

        // Резолвим хост для диагностики
        let hostResolution = { resolved: false };
        if (info.host) {
            hostResolution = await resolveHostname(info.host);
        }

        const status = {
            connected: info.connected,
            host: info.host,
            port: info.port,
            clientId: info.clientId,
            subscribedTopics: info.subscribedTopics,
            connectionAttempts: info.connectionAttempts,
            isConnecting: info.isConnecting,
            hostResolution,
            timestamp: new Date().toISOString(),
            system: {
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                platform: process.platform
            }
        };

        res.json(status);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Диагностика сети
router.get('/network/diagnose', async (req, res) => {
    const hosts = [
        'polivaikin',
        'localhost',
        '127.0.0.1',
        '8.8.8.8', // Google DNS для проверки интернета
        process.env.DB_HOST
    ].filter(Boolean);

    try {
        const results = await Promise.all(
            hosts.map(host => resolveHostname(host))
        );

        // Проверяем порт MQTT
        const mqttPort = process.env.MQTT_BROKER ?
            new URL(process.env.MQTT_BROKER).port || 1883 : 1883;

        // Проверяем доступность MQTT порта
        const net = await import('net');
        const mqttPortCheck = await new Promise((resolve) => {
            const socket = new net.Socket();
            socket.setTimeout(2000);

            socket.on('connect', () => {
                socket.destroy();
                resolve({ open: true });
            });

            socket.on('timeout', () => {
                socket.destroy();
                resolve({ open: false, error: 'Таймаут' });
            });

            socket.on('error', (err) => {
                resolve({ open: false, error: err.message });
            });

            socket.connect(mqttPort, 'localhost');
        });

        res.json({
            hosts: results,
            mqtt: {
                brokerUrl: process.env.MQTT_BROKER,
                port: mqttPort,
                portOpen: mqttPortCheck.open,
                portError: mqttPortCheck.error
            },
            recommendations: results.map(result => {
                if (!result.resolved && result.hostname === 'polivaikin') {
                    return `Используйте 'localhost' вместо '${result.hostname}' в .env файле`;
                }
                return null;
            }).filter(Boolean)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Подписаться на тему
router.post('/subscribe', (req, res) => {
    const { topic, qos = 1 } = req.body;

    if (!topic) {
        return res.status(400).json({ error: 'Тема обязательна' });
    }

    if (!mqttService.client || !mqttService.client.connected) {
        return res.status(503).json({ error: 'MQTT клиент не подключен' });
    }

    mqttService.client.subscribe(topic, { qos }, (err, granted) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        mqttService.subscribedTopics.add(topic);
        res.json({
            message: `Подписан на тему: ${topic}`,
            granted: granted[0]
        });
    });
});

// Отписаться от темы
router.post('/unsubscribe', (req, res) => {
    const { topic } = req.body;

    if (!topic) {
        return res.status(400).json({ error: 'Тема обязательна' });
    }

    if (!mqttService.client || !mqttService.client.connected) {
        return res.status(503).json({ error: 'MQTT клиент не подключен' });
    }

    mqttService.client.unsubscribe(topic, (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        mqttService.subscribedTopics.delete(topic);
        res.json({ message: `Отписан от темы: ${topic}` });
    });
});

// Опубликовать сообщение
router.post('/publish', (req, res) => {
    const { topic, message, qos = 1, retain = false } = req.body;

    if (!topic || !message) {
        return res.status(400).json({
            error: 'Тема и сообщение обязательны'
        });
    }

    if (!mqttService.client || !mqttService.client.connected) {
        return res.status(503).json({ error: 'MQTT клиент не подключен' });
    }

    const success = mqttService.publish(topic, message, { qos, retain });

    if (success) {
        res.json({
            message: 'Сообщение опубликовано',
            topic,
            qos,
            retain,
            timestamp: new Date().toISOString()
        });
    } else {
        res.status(500).json({ error: 'Не удалось опубликовать сообщение' });
    }
});

// Отправить команду устройству
router.post('/command/:deviceCode', (req, res) => {
    const { command, parameters, waitForConfirm = false } = req.body;

    if (!command) {
        return res.status(400).json({ error: 'Команда обязательна' });
    }

    if (!mqttService.client || !mqttService.client.connected) {
        return res.status(503).json({ error: 'MQTT клиент не подключен' });
    }

    if (waitForConfirm) {
        // Отправляем с ожиданием подтверждения
        mqttService.sendCommand(req.params.deviceCode, command, parameters || {}, (error, confirmData) => {
            if (error) {
                return res.status(500).json({
                    error: error.message,
                    deviceCode: req.params.deviceCode,
                    command
                });
            }

            res.json({
                message: `Команда ${command} отправлена и подтверждена`,
                deviceCode: req.params.deviceCode,
                command,
                parameters,
                confirmation: confirmData,
                timestamp: new Date().toISOString()
            });
        });
    } else {
        // Отправляем без подтверждения
        mqttService.publish(`commands/${req.params.deviceCode}`, {
            command,
            parameters: parameters || {},
            timestamp: new Date().toISOString()
        }, { qos: 1 });

        res.json({
            message: `Команда ${command} отправлена на устройство`,
            deviceCode: req.params.deviceCode,
            command,
            parameters,
            timestamp: new Date().toISOString()
        });
    }
});

// Получить историю MQTT сообщений
router.get('/history', async (req, res) => {
    const { topic, startDate, endDate, limit = 50, deviceCode } = req.query;

    try {
        const conn = await getConnection();

        let query = `
            SELECT 
                sl.id, sl.action_type, sl.action_description,
                sl.created_at, sl.success, sl.ip_address,
                sd.device_code, sd.device_name
            FROM system_logs sl
            LEFT JOIN system_devices sd ON sl.ip_address LIKE CONCAT('%', sd.device_code, '%')
            WHERE sl.action_type IN ('mqtt_message', 'mqtt_raw_message')
        `;

        const params = [];

        if (topic) {
            query += ' AND sl.action_description LIKE ?';
            params.push(`%"topic":"%${topic}%"%`);
        }

        if (deviceCode) {
            query += ' AND (sd.device_code = ? OR sl.ip_address LIKE ?)';
            params.push(deviceCode, `%${deviceCode}%`);
        }

        if (startDate) {
            query += ' AND sl.created_at >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND sl.created_at <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY sl.created_at DESC LIMIT ?';
        params.push(parseInt(limit));

        const messages = await conn.query(query, params);

        // Парсим JSON из action_description
        const parsedMessages = messages.map(msg => {
            try {
                const desc = JSON.parse(msg.action_description);
                return {
                    ...msg,
                    parsed: desc
                };
            } catch {
                return {
                    ...msg,
                    parsed: null
                };
            }
        });

        conn.release();

        res.json({
            messages: parsedMessages,
            total: parsedMessages.length,
            filters: {
                topic,
                deviceCode,
                startDate,
                endDate
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Управление подключением MQTT
router.post('/connection', (req, res) => {
    const { action } = req.body;

    switch (action) {
        case 'reconnect':
            if (mqttService.client && mqttService.client.connected) {
                mqttService.client.end();
            }
            setTimeout(() => mqttService.connect(), 1000);
            res.json({ message: 'Переподключение к MQTT брокеру' });
            break;

        case 'disconnect':
            mqttService.disconnect();
            res.json({ message: 'Отключено от MQTT брокера' });
            break;

        case 'test':
            // Тестовое сообщение
            mqttService.publish('biosphera/test', {
                test: true,
                message: 'Test message from API',
                timestamp: new Date().toISOString()
            }, { qos: 1 });
            res.json({ message: 'Тестовое сообщение отправлено' });
            break;

        default:
            res.status(400).json({ error: 'Неизвестное действие' });
    }
});

// Получить список активных подписок
router.get('/subscriptions', (req, res) => {
    const subscriptions = Array.from(mqttService.subscribedTopics).map(topic => ({
        topic,
        active: true,
        qos: 1
    }));

    res.json({
        subscriptions,
        count: subscriptions.length,
        clientId: mqttService.config?.options.clientId
    });
});

// Проверить доступность MQTT брокера
router.get('/ping', async (req, res) => {
    try {
        const info = mqttService.getConnectionInfo();

        if (!info.connected) {
            return res.status(503).json({
                status: 'offline',
                message: 'MQTT клиент не подключен'
            });
        }

        // Отправляем ping сообщение
        const pingId = `ping_${Date.now()}`;
        const pingTopic = `biosphera/ping/${pingId}`;
        const pongTopic = `biosphera/pong/${pingId}`;

        let pongReceived = false;
        let pingTimeout;

        // Подписываемся на ответ
        mqttService.client.subscribe(pongTopic, { qos: 1 }, (err) => {
            if (err) {
                return res.status(500).json({
                    status: 'error',
                    error: `Ошибка подписки: ${err.message}`
                });
            }

            // Таймаут для ожидания ответа
            pingTimeout = setTimeout(() => {
                if (!pongReceived) {
                    mqttService.client.unsubscribe(pongTopic);
                    res.json({
                        status: 'timeout',
                        message: 'Таймаут ожидания ответа',
                        pingId,
                        latency: null
                    });
                }
            }, 5000);

            // Отправляем ping
            const pingTime = Date.now();
            mqttService.publish(pingTopic, {
                type: 'ping',
                pingId,
                timestamp: new Date().toISOString()
            }, { qos: 1 });

            // Обработчик ответа
            const pongHandler = (topic, message) => {
                if (topic === pongTopic) {
                    try {
                        const pongData = JSON.parse(message.toString());
                        if (pongData.pingId === pingId) {
                            pongReceived = true;
                            clearTimeout(pingTimeout);
                            mqttService.client.unsubscribe(pongTopic);

                            const latency = Date.now() - pingTime;

                            res.json({
                                status: 'online',
                                message: 'MQTT брокер доступен',
                                pingId,
                                latency: `${latency}ms`,
                                brokerInfo: {
                                    host: info.host,
                                    port: info.port,
                                    clientId: info.clientId
                                }
                            });
                        }
                    } catch (error) {
                        // Игнорируем невалидные сообщения
                    }
                }
            };

            mqttService.client.on('message', pongHandler);

            // Удаляем обработчик через 5 секунд
            setTimeout(() => {
                mqttService.client.removeListener('message', pongHandler);
            }, 5000);
        });

    } catch (error) {
        res.status(500).json({
            status: 'error',
            error: error.message
        });
    }
});

export default router;