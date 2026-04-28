import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all
router.get('/', authMiddleware, checkPermission('deviceParameters.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM device_parameters');
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by ID
router.get('/:id', authMiddleware, checkPermission('deviceParameters.read'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM device_parameters WHERE id=?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json(rows[0]);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('deviceParameters.create'), async (req, res, next) => {
    let conn;
    const { parameter_name, unit, value_type, description } = req.body;
    try {
        conn = await getConnection();
        const result = await conn.query(
            'INSERT INTO device_parameters (parameter_name, unit, value_type, description) VALUES (?, ?, ?, ?)',
            [parameter_name, unit || null, value_type || 'number', description || null]
        );
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE
router.put('/:id', authMiddleware, checkPermission('deviceParameters.update'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    const { parameter_name, unit, value_type, description } = req.body;
    try {
        conn = await getConnection();
        await conn.query(
            'UPDATE device_parameters SET parameter_name=?, unit=?, value_type=?, description=? WHERE id=?',
            [parameter_name, unit || null, value_type || 'number', description || null, id]
        );
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:id', authMiddleware, checkPermission('deviceParameters.delete'), async (req, res, next) => {
    let conn;
    const { id } = req.params;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM device_parameters WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
