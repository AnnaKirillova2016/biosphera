import { config } from 'dotenv';
import dns from 'dns';
import { promisify } from 'util';

config();

const dnsLookup = promisify(dns.lookup);

// Функция для разрешения хоста в IP
async function resolveHost(hostname) {
    try {
        // Если это уже IP-адрес, возвращаем как есть
        if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
            console.log(`✅ Хост ${hostname} уже IP-адрес`);
            return hostname;
        }

        // Пытаемся разрешить имя хоста
        const result = await dnsLookup(hostname);
        console.log(`✅ Разрешен хост ${hostname} -> ${result.address}`);
        return result.address;
    } catch (error) {
        console.warn(`⚠️ Не удалось разрешить хост ${hostname}: ${error.message}`);

        // Пробуем альтернативные варианты
        if (hostname === 'polivaikin') {
            console.log('🔄 Пробую альтернативные хосты...');
            const alternatives = ['localhost', '127.0.0.1'];

            for (const alt of alternatives) {
                try {
                    const altResult = await dnsLookup(alt);
                    console.log(`✅ Использую альтернативный хост ${alt} -> ${altResult.address}`);
                    return altResult.address;
                } catch (altError) {
                    continue;
                }
            }
        }

        throw new Error(`Не удалось разрешить хост ${hostname}`);
    }
}

// Получаем MQTT конфигурацию с разрешенным IP
async function getMqttConfig() {
    const brokerUrl = process.env.MQTT_BROKER || 'mqtt://localhost:1883';

    try {
        // Парсим URL
        const url = new URL(brokerUrl);
        const hostname = url.hostname;
        const port = url.port || 1883;

        // Разрешаем хост в IP
        const resolvedIp = await resolveHost(hostname);

        // Собираем новый URL с IP
        const resolvedUrl = `${url.protocol}//${resolvedIp}:${port}`;

        console.log(`📡 MQTT URL: ${brokerUrl} -> ${resolvedUrl}`);

        return {
            brokerUrl: resolvedUrl,
            originalBrokerUrl: brokerUrl,
            options: {
                host: resolvedIp,
                port: parseInt(port),
                username: process.env.MQTT_USERNAME,
                password: process.env.MQTT_PASSWORD,
                clientId: `biosphera_api_${Math.random().toString(36).substr(2, 9)}`,
                clean: true,
                connectTimeout: 10000,
                reconnectPeriod: 2000,
                keepalive: 60,
                // Дополнительные опции для стабильности
                reschedulePings: true,
                queueQoSZero: false,
                protocolVersion: 4, // MQTT 3.1.1
                properties: {
                    sessionExpiryInterval: 3600
                }
            },
            topics: {
                oasisA: process.env.MQTT_TOPIC_OasisA || 'modules/oasisA/#',
                devices: 'modules/devices/#',
                sensors: 'sensors/#',
                commands: 'commands/#',
                status: 'status/#'
            }
        };
    } catch (error) {
        console.error('❌ Ошибка конфигурации MQTT:', error.message);

        // Возвращаем конфигурацию по умолчанию
        return {
            brokerUrl: 'mqtt://127.0.0.1:1883',
            originalBrokerUrl: brokerUrl,
            options: {
                host: '127.0.0.1',
                port: 1883,
                username: process.env.MQTT_USERNAME,
                password: process.env.MQTT_PASSWORD,
                clientId: `biosphera_api_fallback_${Math.random().toString(36).substr(2, 9)}`,
                clean: true,
                connectTimeout: 10000
            },
            topics: {
                oasisA: 'modules/oasisA/#',
                devices: 'modules/devices/#',
                sensors: 'sensors/#',
                commands: 'commands/#'
            }
        };
    }
}

// Создаем и экспортируем конфигурацию
const mqttConfigPromise = getMqttConfig();

export { mqttConfigPromise };