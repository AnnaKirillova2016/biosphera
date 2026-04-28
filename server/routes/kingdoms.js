import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET /kingdoms
router.get('/', async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const kingdoms = await conn.query('SELECT * FROM kingdoms');
        res.json(kingdoms);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// POST /kingdoms
router.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO kingdoms (name) VALUES (?)', [name]);
        res.status(201).json({ id: result.insertId });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// PUT /kingdoms/:id
router.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE kingdoms SET name=? WHERE id=?', [name, id]);
        res.json({ success: true });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// DELETE /kingdoms/:id
router.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM kingdoms WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

export default router;
