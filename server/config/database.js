import mariadb from 'mariadb';
import { config } from 'dotenv';

config();

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true,
    typeCast: function (field, next) {
        if (field.type === "BIGINT") return parseInt(field.string(), 10);
        return next();
    }
});

export const getConnection = () => pool.getConnection();
export { pool };