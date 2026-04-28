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
        const sql = `
            SELECT s.device_type_id, s.parameter_id, dt.name AS device_type_name, dp.parameter_name
            FROM smart_device_measured_parameters s
                     LEFT JOIN smart_device_types dt ON s.device_type_id = dt.id
                     LEFT JOIN device_parameters dp ON s.parameter_id = dp.id
        `;
        const rows = await conn.query(sql);
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by device_type_id & parameter_id
router.get('/:device_type_id/:parameter_id', authMiddleware, checkPermission('smartDeviceTypes.read'), async (req, res, next) => {
    const { device_type_id, parameter_id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const sql = `
            SELECT s.device_type_id, s.parameter_id, dt.name AS device_type_name, dp.parameter_name
            FROM smart_device_measured_parameters s
                     LEFT JOIN smart_device_types dt ON s.device_type_id = dt.id
                     LEFT JOIN device_parameters dp ON s.parameter_id = dp.id
            WHERE s.device_type_id=? AND s.parameter_id=?
        `;
        const rows = await conn.query(sql, [device_type_id, parameter_id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json(rows[0]);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('smartDeviceTypes.create'), async (req, res, next) => {
    const { device_type_id, parameter_id } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('INSERT INTO smart_device_measured_parameters (device_type_id, parameter_id) VALUES (?, ?)', [device_type_id, parameter_id]);
        res.json({ message: 'Created' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:device_type_id/:parameter_id', authMiddleware, checkPermission('smartDeviceTypes.delete'), async (req, res, next) => {
    const { device_type_id, parameter_id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM smart_device_measured_parameters WHERE device_type_id=? AND parameter_id=?', [device_type_id, parameter_id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
