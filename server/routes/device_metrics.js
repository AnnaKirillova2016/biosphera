import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all metrics (optionally by device)
router.get('/', authMiddleware, checkPermission('deviceMetrics.read'), async (req, res, next) => {
    const { device_id, parameter_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        let sql = `SELECT * FROM device_metrics WHERE 1=1`;
        const params = [];
        if (device_id) { sql += ' AND device_id=?'; params.push(device_id); }
        if (parameter_id) { sql += ' AND parameter_id=?'; params.push(parameter_id); }
        const rows = await conn.query(sql, params);
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET metric by ID
router.get('/:id', authMiddleware, checkPermission('deviceMetrics.read'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [metric] = await conn.query('SELECT * FROM device_metrics WHERE id=?', [id]);
        if (!metric) return res.status(404).json({ message: 'Metric not found' });
        res.json(metric);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE metric
router.post('/', authMiddleware, checkPermission('deviceMetrics.create'), async (req, res, next) => {
    const { device_id, parameter_id, value_number, value_string, value_bool, value_json, value_datetime } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query(
            `INSERT INTO device_metrics (device_id, parameter_id, value_number, value_string, value_bool, value_json, value_datetime)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [device_id, parameter_id, value_number, value_string, value_bool, value_json, value_datetime]
        );
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE metric
router.put('/:id', authMiddleware, checkPermission('deviceMetrics.update'), async (req, res, next) => {
    const { id } = req.params;
    const { device_id, parameter_id, value_number, value_string, value_bool, value_json, value_datetime } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query(
            `UPDATE device_metrics SET device_id=?, parameter_id=?, value_number=?, value_string=?, value_bool=?, value_json=?, value_datetime=? WHERE id=?`,
            [device_id, parameter_id, value_number, value_string, value_bool, value_json, value_datetime, id]
        );
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE metric
router.delete('/:id', authMiddleware, checkPermission('deviceMetrics.delete'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM device_metrics WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
