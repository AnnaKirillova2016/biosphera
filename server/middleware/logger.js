import winston from 'winston';
import { getConnection } from '../config/database.js';

// Настройка логгера
const logger = winston.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/combined.log' }),
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

// Middleware для логирования запросов
const requestLogger = async (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', async () => {
        const duration = Date.now() - startTime;

        logger.info({
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            duration: `${duration}ms`,
            userAgent: req.get('user-agent'),
            ip: req.ip
        });

        // Сохраняем в базу данных для важных действий
        if (req.method !== 'GET' && res.statusCode < 400) {
            try {
                const conn = await getConnection();
                await conn.query(`
                    INSERT INTO system_logs
                        (action_type, action_description, ip_address, success)
                    VALUES (?, ?, ?, ?)
                `, [
                    `${req.method} ${req.baseUrl}${req.path}`,
                    JSON.stringify({
                        params: req.params,
                        query: req.query,
                        body: req.body
                    }),
                    req.ip,
                    res.statusCode < 400
                ]);
                conn.release();
            } catch (error) {
                console.error('Ошибка записи лога в БД:', error);
            }
        }
    });

    next();
};

export { logger, requestLogger };