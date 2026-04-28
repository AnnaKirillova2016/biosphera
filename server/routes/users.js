import express from 'express';
import bcrypt from 'bcrypt';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

router.use(authMiddleware);

/* =========================
   Вспомогательный SELECT
   ========================= */
const userSelect = `
    SELECT
        u.id,
        u.username,
        u.email,
        u.is_active,
        u.firstName,
        u.lastName,
        u.Patronymic,
        p.id   AS position_id,
        p.name AS position
    FROM users u
        JOIN positions p ON u.position_id = p.id
`;

/* =========================
   GET /users
   ========================= */
router.get('/', checkPermission('users.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const users = await conn.query(userSelect);
        res.json(users);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   GET /users/:id
   ========================= */
router.get('/:id', checkPermission('users.read'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [user] = await conn.query(userSelect + ' WHERE u.id = ?', [id]);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   POST /users
   ========================= */
router.post('/', checkPermission('users.create'), async (req, res, next) => {
    const {
        username,
        email,
        password,
        firstName,
        lastName,
        Patronymic,
        position_id
    } = req.body;

    let conn;
    try {
        conn = await getConnection();

        // Проверка должности
        const [pos] = await conn.query('SELECT id FROM positions WHERE id = ?', [position_id]);
        if (!pos) {
            return res.status(400).json({ message: 'Invalid position_id' });
        }

        const password_hash = await bcrypt.hash(password, 10);

        const result = await conn.query(
            `INSERT INTO users
             (username, email, password_hash, firstName, lastName, Patronymic, position_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [username, email, password_hash, firstName, lastName, Patronymic, position_id]
        );

        const [newUser] = await conn.query(userSelect + ' WHERE u.id = ?', [result.insertId]);
        res.status(201).json(newUser);

    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   PUT /users/:id
   ========================= */
router.put('/:id', checkPermission('users.update'), async (req, res, next) => {
    const { id } = req.params;
    const {
        username,
        email,
        is_active,
        firstName,
        lastName,
        Patronymic,
        position_id
    } = req.body;

    let conn;
    try {
        conn = await getConnection();

        if (position_id) {
            const [pos] = await conn.query('SELECT id FROM positions WHERE id = ?', [position_id]);
            if (!pos) {
                return res.status(400).json({ message: 'Invalid position_id' });
            }
        }

        await conn.query(`
            UPDATE users SET
                             username    = COALESCE(?, username),
                             email       = COALESCE(?, email),
                             is_active   = COALESCE(?, is_active),
                             firstName   = COALESCE(?, firstName),
                             lastName    = COALESCE(?, lastName),
                             Patronymic  = COALESCE(?, Patronymic),
                             position_id = COALESCE(?, position_id)
            WHERE id = ?
        `, [
            username ?? null,
            email ?? null,
            is_active ?? null,
            firstName ?? null,
            lastName ?? null,
            Patronymic ?? null,
            position_id ?? null,
            id
        ]);

        const [updated] = await conn.query(userSelect + ' WHERE u.id = ?', [id]);
        res.json(updated);

    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   PUT /users/:id/password
   ========================= */
router.put('/:id/password', checkPermission('users.update'), async (req, res, next) => {
    const { id } = req.params;
    const { password } = req.body;

    let conn;
    try {
        conn = await getConnection();
        const password_hash = await bcrypt.hash(password, 10);
        await conn.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, id]);
        res.json({ message: 'Password updated' });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   DELETE /users/:id
   ========================= */
router.delete('/:id', checkPermission('users.delete'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE users SET is_active = 0 WHERE id = ?', [id]);
        res.json({ message: 'User deactivated' });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// GET /users/me/roles
router.get('/me/roles', authMiddleware, async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();

        const roles = await conn.query(`
            SELECT r.id, r.name
            FROM user_roles ur
            JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = ?
              AND r.is_active = 1
        `, [req.user.id]);

        res.json(roles);
    } catch (e) {
        next(e);
    } finally {
        if (conn) conn.release();
    }
});


export default router;
