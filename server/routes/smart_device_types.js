import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all
router.get('/', authMiddleware, checkPermission('smartDeviceTypes.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM smart_device_types');
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by ID
router.get('/:id', authMiddleware, checkPermission('smartDeviceTypes.read'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM smart_device_types WHERE id=?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json(rows[0]);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('smartDeviceTypes.create'), async (req, res, next) => {
    let conn;
    const { name } = req.body;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO smart_device_types (name) VALUES (?)', [name]);
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE
router.put('/:id', authMiddleware, checkPermission('smartDeviceTypes.update'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    const { name } = req.body;
    try {
        conn = await getConnection();
        await conn.query('UPDATE smart_device_types SET name=? WHERE id=?', [name, id]);
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:id', authMiddleware, checkPermission('smartDeviceTypes.delete'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM smart_device_types WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
