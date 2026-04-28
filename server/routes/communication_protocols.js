import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all
router.get('/', authMiddleware, checkPermission('communicationProtocols.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM communication_protocols');
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by ID
router.get('/:id', authMiddleware, checkPermission('communicationProtocols.read'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM communication_protocols WHERE id=?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json(rows[0]);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('communicationProtocols.create'), async (req, res, next) => {
    let conn;
    const { name } = req.body;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO communication_protocols (name) VALUES (?)', [name]);
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE
router.put('/:id', authMiddleware, checkPermission('communicationProtocols.update'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    const { name } = req.body;
    try {
        conn = await getConnection();
        await conn.query('UPDATE communication_protocols SET name=? WHERE id=?', [name, id]);
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:id', authMiddleware, checkPermission('communicationProtocols.delete'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM communication_protocols WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
