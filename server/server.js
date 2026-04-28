import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';
import path from 'path'

import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';
import mqttService from './services/mqttService.js';

config();

const app = express();
const PORT = process.env.PORT || 3000;

// Безопасность
app.use(helmet());

// CORS
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:8080',
    'http://192.168.31.159:5173',
    'http://DESKTOP-SUSDV5F:5173'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));


// Парсинг JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('./files', express.static(path.join(process.cwd(), 'files')));

// Логирование
app.use(requestLogger);

// Ограничение запросов
const limiter = rateLimit({
    windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS) || 900000,
    max: parseInt(process.env.API_RATE_LIMIT_MAX) || 100,
    message: 'Слишком много запросов с этого IP'
});
app.use('/api/', limiter);

// Маршруты
app.use('/', routes);

// Обработка ошибок
app.use(notFoundHandler);
app.use(errorHandler);

// Запуск сервера
const server = app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`📊 База данных: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    console.log(`📡 MQTT брокер: ${process.env.MQTT_BROKER}`);
});

// Обработка завершения
process.on('SIGTERM', () => {
    console.log('🛑 Получен SIGTERM, завершение работы...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        mqttService.client.end();
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🛑 Получен SIGINT, завершение работы...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        mqttService.client.end();
        process.exit(0);
    });
});

export default app;