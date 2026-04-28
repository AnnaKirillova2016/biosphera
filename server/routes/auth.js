import express from 'express';
import { getConnection } from '../config/database.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt'; // для проверки пароля

const router = express.Router();

function generateAccessToken(user) {
    return jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );
}

function generateRefreshToken(user) {
    return jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );
}

// -------------------- LOGIN --------------------
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    let conn;

    try {
        conn = await getConnection();
        const [user] = await conn.query(
            'SELECT * FROM users WHERE email=? AND is_active=1',
            [email]
        );

        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        res.json({
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (conn) conn.release();
    }
});

// -------------------- REFRESH --------------------
router.post('/refresh', (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) return res.sendStatus(401);

    try {
        const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const accessToken = jwt.sign(
            { id: payload.id },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        res.json({ accessToken });
    } catch {
        res.sendStatus(403);
    }
});

export default router;
