import mqtt from 'mqtt';
import { mqttConfigPromise } from '../config/mqtt.js';
import { getConnection } from '../config/database.js';

class MQTTService {
    constructor() {
        this.client = null;
        this.subscribedTopics = new Set();
        this.connectionAttempts = 0;
        this.maxConnectionAttempts = 5;
        this.isConnecting = false;

        this.init();
    }

    async init() {
        try {
            const config = await mqttConfigPromise;
            this.config = config;
            this.connect();
        } catch (error) {
            console.error('❌ Ошибка инициализации MQTT:', error);
            setTimeout(() => this.init(), 5000);
        }
    }

    connect() {
        if (this.isConnecting) return;

        this.isConnecting = true;
        this.connectionAttempts++;

        console.log(`🔌 Попытка подключения MQTT #${this.connectionAttempts}...`);
        console.log(`   URL: ${this.config.brokerUrl}`);
        console.log(`   Host: ${this.config.options.host}:${this.config.options.port}`);

        // Создаем клиент
        this.client = mqtt.connect(this.config.brokerUrl, this.config.options);

        // Обработчики событий
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        if (!this.client) return;

        this.client.on('connect', () => {
            console.log('✅ Успешное подключение к MQTT брокеру');
            console.log(`   Client ID: ${this.config.options.clientId}`);
            console.log(`   Протокол: MQTT ${this.client.options.protocolVersion}`);

            this.connectionAttempts = 0;
            this.isConnecting = false;
            this.subscribeToTopics();

            // Публикуем статус подключения
            this.publishStatus('online');
        });

        this.client.on('message', async (topic, message) => {
            await this.handleMessage(topic, message.toString());
        });

        this.client.on('error', (err) => {
            console.error('❌ Ошибка MQTT:', err.message);
            this.isConnecting = false;

            if (this.connectionAttempts < this.maxConnectionAttempts) {
                console.log(`🔄 Повторная попытка через 5 секунд...`);
                setTimeout(() => this.connect(), 5000);
            }
        });

        this.client.on('offline', () => {
            console.log('🔌 MQTT отключен');
            this.isConnecting = false;
        });

        this.client.on('close', () => {
            console.log('🔒 Соединение MQTT закрыто');
            this.isConnecting = false;

            if (this.client && !this.client.reconnecting) {
                console.log('🔄 Переподключение...');
                setTimeout(() => this.connect(), 3000);
            }
        });

        this.client.on('reconnect', () => {
            console.log('🔄 MQTT переподключение...');
            this.isConnecting = true;
        });

        this.client.on('end', () => {
            console.log('⏹️ MQTT соединение завершено');
            this.isConnecting = false;
        });

        // Мониторинг пингов
        this.client.on('packetsend', (packet) => {
            if (packet.cmd === 'pingreq') {
                console.log('📤 Отправлен ping запрос');
            }
        });

        this.client.on('packetreceive', (packet) => {
            if (packet.cmd === 'pingresp') {
                console.log('📥 Получен ping ответ');
            }
        });
    }

    subscribeToTopics() {
        if (!this.client || !this.client.connected) {
            console.warn('⚠️ Не могу подписаться: клиент не подключен');
            return;
        }

        const topics = Object.values(this.config.topics);

        topics.forEach(topic => {
            this.client.subscribe(topic, { qos: 1 }, (err, granted) => {
                if (err) {
                    console.error(`❌ Ошибка подписки на ${topic}:`, err.message);
                } else {
                    this.subscribedTopics.add(topic);
                    console.log(`📡 Подписан на тему: ${topic} (QoS: ${granted[0].qos})`);
                }
            });
        });
    }

    async handleMessage(topic, message) {
        try {
            const data = JSON.parse(message);
            const timestamp = new Date().toISOString();

            console.log(`📨 [${timestamp}] Тема: ${topic}`);
            console.log('   Данные:', JSON.stringify(data, null, 2));

            // Сохраняем в базу данных
            await this.saveToDatabase(topic, data);

        } catch (error) {
            console.error('❌ Ошибка обработки MQTT сообщения:', error.message);
            console.log('   Сырое сообщение:', message.substring(0, 200));

            // Сохраняем даже невалидный JSON для отладки
            await this.saveRawMessage(topic, message);
        }
    }

    async saveToDatabase(topic, data) {
        const conn = await getConnection();

        try {
            // Определяем тип сообщения по теме
            if (topic.includes('/oasisA/')) {
                await this.saveOasisAData(topic, data, conn);
            } else if (topic.includes('/sensors/')) {
                await this.saveSensorData(topic, data, conn);
            } else if (topic.includes('/devices/')) {
                await this.saveDeviceData(topic, data, conn);
            } else {
                // Сохраняем неизвестные сообщения в лог
                await conn.query(`
                    INSERT INTO system_logs 
                    (action_type, action_description, ip_address)
                    VALUES (?, ?, ?)
                `, [
                    'mqtt_message',
                    JSON.stringify({ topic, data }),
                    'mqtt_broker'
                ]);
            }
        } catch (error) {
            console.error('❌ Ошибка сохранения в БД:', error.message);
        } finally {
            conn.release();
        }
    }

    async saveRawMessage(topic, rawMessage) {
        const conn = await getConnection();

        try {
            await conn.query(`
                INSERT INTO system_logs 
                (action_type, action_description, success, error_message, ip_address)
                VALUES (?, ?, ?, ?, ?)
            `, [
                'mqtt_raw_message',
                `Topic: ${topic}\nMessage: ${rawMessage.substring(0, 1000)}`,
                false,
                'Invalid JSON',
                'mqtt_broker'
            ]);
        } catch (error) {
            console.error('❌ Ошибка сохранения сырого сообщения:', error.message);
        } finally {
            conn.release();
        }
    }

    async saveOasisAData(topic, data, conn) {
        // Извлекаем код устройства из темы
        const deviceCode = topic.split('/')[2] || 'unknown';

        // Находим ID устройства
        const [device] = await conn.query(
            'SELECT id FROM system_devices WHERE device_code = ?',
            [deviceCode]
        );

        if (!device) {
            console.warn(`⚠️ Устройство не найдено: ${deviceCode}`);
            return;
        }

        // Сохраняем метрики
        await conn.query(`
            INSERT INTO device_metrics 
            (device_id, temperature, humidity_percent, water_consumption_l, 
             efficiency_percent, co2_level_ppm, light_level_lux, ph_level,
             recorded_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [
            device.id,
            data.temperature,
            data.humidity,
            data.water_consumption,
            data.efficiency,
            data.co2,
            data.light,
            data.ph
        ]);

        console.log(`💾 Сохранены данные устройства ${deviceCode}`);
    }

    // Публикация статуса системы
    publishStatus(status) {
        const topic = `biosphera/system/status`;
        const message = JSON.stringify({
            status,
            service: 'api',
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        });

        this.publish(topic, message, { qos: 1, retain: true });
    }

    // Улучшенная публикация с обработкой ошибок
    publish(topic, message, options = { qos: 0, retain: false }) {
        if (!this.client || !this.client.connected) {
            console.error(`❌ Не могу опубликовать: клиент не подключен (${topic})`);
            return false;
        }

        const payload = typeof message === 'object'
            ? JSON.stringify(message)
            : message;

        this.client.publish(topic, payload, options, (err) => {
            if (err) {
                console.error(`❌ Ошибка публикации в ${topic}:`, err.message);
            } else {
                console.log(`✅ Опубликовано в ${topic}:`,
                    payload.length > 100 ? payload.substring(0, 100) + '...' : payload);
            }
        });

        return true;
    }

    // Команды устройствам с подтверждением
    sendCommand(deviceCode, command, payload = {}, callback) {
        const topic = `commands/${deviceCode}`;
        const message = JSON.stringify({
            command,
            payload,
            timestamp: new Date().toISOString(),
            messageId: `cmd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        });

        this.publish(topic, message, { qos: 1 });

        // Подписываемся на подтверждение
        const confirmTopic = `commands/${deviceCode}/confirm`;
        this.client.subscribe(confirmTopic, { qos: 1 }, (err) => {
            if (!err) {
                console.log(`📡 Ожидаю подтверждение на ${confirmTopic}`);

                // Таймаут для подтверждения
                const timeout = setTimeout(() => {
                    console.warn(`⚠️ Таймаут подтверждения команды для ${deviceCode}`);
                    this.client.unsubscribe(confirmTopic);
                    if (callback) callback(new Error('Таймаут подтверждения'), null);
                }, 10000);

                // Обработчик подтверждения
                const confirmHandler = (topic, msg) => {
                    try {
                        const confirmData = JSON.parse(msg.toString());
                        if (confirmData.originalMessageId === message.messageId) {
                            console.log(`✅ Подтверждение получено от ${deviceCode}`);
                            clearTimeout(timeout);
                            this.client.unsubscribe(confirmTopic);
                            if (callback) callback(null, confirmData);
                        }
                    } catch (error) {
                        // Игнорируем невалидные сообщения
                    }
                };

                // Временно добавляем обработчик
                this.client.on('message', confirmHandler);

                // Удаляем обработчик после таймаута
                setTimeout(() => {
                    this.client.removeListener('message', confirmHandler);
                }, 10000);
            }
        });
    }

    // Получить информацию о подключении
    getConnectionInfo() {
        return {
            connected: this.client ? this.client.connected : false,
            host: this.config?.options.host,
            port: this.config?.options.port,
            clientId: this.config?.options.clientId,
            subscribedTopics: Array.from(this.subscribedTopics),
            connectionAttempts: this.connectionAttempts,
            isConnecting: this.isConnecting
        };
    }

    // Завершить соединение
    disconnect() {
        if (this.client) {
            console.log('🔌 Завершение MQTT соединения...');
            this.publishStatus('offline');
            this.client.end();
        }
    }
}

// Создаем экземпляр сервиса
const mqttService = new MQTTService();

// Обработка завершения приложения
process.on('SIGINT', () => {
    console.log('\n🛑 Получен SIGINT, завершение MQTT...');
    mqttService.disconnect();
    setTimeout(() => process.exit(0), 1000);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Получен SIGTERM, завершение MQTT...');
    mqttService.disconnect();
    setTimeout(() => process.exit(0), 1000);
});

export default mqttService;