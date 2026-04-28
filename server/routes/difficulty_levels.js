import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all
router.get('/', authMiddleware, checkPermission('view_difficulty_levels'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM difficulty_levels');
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by ID
router.get('/:id', authMiddleware, checkPermission('view_difficulty_levels'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [row] = await conn.query('SELECT * FROM difficulty_levels WHERE id=?', [id]);
        if (!row) return res.status(404).json({ message: 'Not found' });
        res.json(row);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('create_difficulty_levels'), async (req, res, next) => {
    const { level_name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO difficulty_levels(level_name) VALUES (?)', [level_name]);
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE
router.put('/:id', authMiddleware, checkPermission('update_difficulty_levels'), async (req, res, next) => {
    const { id } = req.params;
    const { level_name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE difficulty_levels SET level_name=? WHERE id=?', [level_name, id]);
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:id', authMiddleware, checkPermission('delete_difficulty_levels'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM difficulty_levels WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
