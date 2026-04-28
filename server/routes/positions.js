import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

router.use(authMiddleware);

/* =========================
   GET /positions
   ========================= */
router.get('/', checkPermission('positions.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const positions = await conn.query(`
            SELECT 
                p.id,
                p.name,
                p.description,
                p.is_active,
                COUNT(u.id) AS users_count
            FROM positions p
            LEFT JOIN users u ON u.position_id = p.id
            GROUP BY p.id
            ORDER BY p.name
        `);
        res.json(positions);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   GET /positions/:id
   ========================= */
router.get('/:id', checkPermission('positions.read'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [position] = await conn.query(`
            SELECT 
                p.id,
                p.name,
                p.description,
                p.is_active,
                COUNT(u.id) AS users_count
            FROM positions p
            LEFT JOIN users u ON u.position_id = p.id
            WHERE p.id = ?
            GROUP BY p.id
        `, [id]);

        if (!position) {
            return res.status(404).json({ message: 'Position not found' });
        }

        res.json(position);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   POST /positions
   ========================= */
router.post('/', checkPermission('positions.create'), async (req, res, next) => {
    const { name, description } = req.body;

    let conn;
    try {
        conn = await getConnection();

        const result = await conn.query(
            'INSERT INTO positions (name, description) VALUES (?, ?)',
            [name, description]
        );

        const [created] = await conn.query(
            'SELECT * FROM positions WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(created);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   PUT /positions/:id
   ========================= */
router.put('/:id', checkPermission('positions.update'), async (req, res, next) => {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    let conn;
    try {
        conn = await getConnection();

        await conn.query(`
            UPDATE positions SET
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                is_active = COALESCE(?, is_active)
            WHERE id = ?
        `, [name ?? null, description ?? null, is_active ?? null, id]);

        const [updated] = await conn.query(
            'SELECT * FROM positions WHERE id = ?',
            [id]
        );

        res.json(updated);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

/* =========================
   DELETE /positions/:id
   Мягкое удаление
   ========================= */
router.delete('/:id', checkPermission('positions.delete'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();

        const [users] = await conn.query(
            'SELECT COUNT(*) AS cnt FROM users WHERE position_id = ?',
            [id]
        );

        if (users.cnt > 0) {
            return res.status(400).json({
                message: 'Нельзя удалить должность, к ней привязаны пользователи'
            });
        }

        await conn.query(
            'UPDATE positions SET is_active = 0 WHERE id = ?',
            [id]
        );

        res.json({ message: 'Position deactivated' });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

export default router;
