import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';
// GET /classes
const router = express.Router();

router.get('/', async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const classes = await conn.query('SELECT * FROM organism_classes');
        res.json(classes);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// POST /classes
router.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { kingdom_id, name } = req.body;
    if (!kingdom_id || !name) return res.status(400).json({ message: 'kingdom_id and name are required' });

    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO organism_classes (kingdom_id, name) VALUES (?, ?)', [kingdom_id, name]);
        res.status(201).json({ id: result.insertId });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// PUT /classes/:id
router.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { kingdom_id, name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE organism_classes SET kingdom_id=?, name=? WHERE id=?', [kingdom_id, name, id]);
        res.json({ success: true });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

// DELETE /classes/:id
router.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM organism_classes WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

export default router