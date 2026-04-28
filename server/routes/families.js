import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const routerFamilies = express.Router();

// GET /families?class_id=
routerFamilies.get('/', async (req, res, next) => {
    const { class_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        const sql = class_id ? 'SELECT * FROM families WHERE class_id=?' : 'SELECT * FROM families';
        const families = class_id ? await conn.query(sql, [class_id]) : await conn.query(sql);
        res.json(families);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// POST /families
routerFamilies.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { class_id, name } = req.body;
    if (!class_id || !name) return res.status(400).json({ message: 'class_id and name required' });
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO families (class_id, name) VALUES (?, ?)', [class_id, name]);
        res.status(201).json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// PUT /families/:id
routerFamilies.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { class_id, name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE families SET class_id=?, name=? WHERE id=?', [class_id, name, id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE /families/:id
routerFamilies.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM families WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default routerFamilies
