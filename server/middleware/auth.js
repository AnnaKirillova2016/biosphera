import jwt from 'jsonwebtoken';
import { getConnection } from '../config/database.js';

export const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Invalid token format' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;

        const conn = await getConnection();
        const [user] = await conn.query(
            'SELECT id, username, email, is_active FROM users WHERE id=?',
            [userId]
        );
        conn.release();

        if (!user || !user.is_active) return res.status(401).json({ message: 'User inactive or not found' });

        req.user = user; // сохраняем пользователя в req
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};
