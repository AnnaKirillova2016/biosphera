import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// ----------------- GET all devices with search -----------------
router.get('/', authMiddleware, checkPermission('devices.read'), async (req, res, next) => {
    const { device_code, location_id, device_type_id, status_id, organism_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        let sql = `SELECT d.*, dt.name AS device_type_name, l.name AS location_name, ds.name AS status_name
                   FROM devices d
                   LEFT JOIN smart_device_types dt ON d.device_type_id = dt.id
                   LEFT JOIN locations l ON d.location_id = l.id
                   LEFT JOIN device_statuses ds ON d.status_id = ds.id
                   WHERE 1=1`;
        const params = [];

        if (device_code) { sql += ' AND d.device_code LIKE ?'; params.push(`%${device_code}%`); }
        if (location_id) { sql += ' AND d.location_id=?'; params.push(location_id); }
        if (device_type_id) { sql += ' AND d.device_type_id=?'; params.push(device_type_id); }
        if (status_id) { sql += ' AND d.status_id=?'; params.push(status_id); }
        if (organism_id) { sql += ' AND d.organism_id=?'; params.push(organism_id); }

        const rows = await conn.query(sql, params);
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// ----------------- GET device by ID -----------------
router.get('/:id', authMiddleware, checkPermission('devices.read'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [device] = await conn.query(
            `SELECT d.*, dt.name AS device_type_name, l.name AS location_name, ds.name AS status_name
             FROM devices d
             LEFT JOIN smart_device_types dt ON d.device_type_id = dt.id
             LEFT JOIN locations l ON d.location_id = l.id
             LEFT JOIN device_statuses ds ON d.status_id = ds.id
             WHERE d.id=?`, [id]
        );
        if (!device) return res.status(404).json({ message: 'Device not found' });
        res.json(device);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// ----------------- CREATE device -----------------
router.post('/', authMiddleware, checkPermission('devices.create'), async (req, res, next) => {
    const { device_code, device_type_id, location_id, organism_id, status_id } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query(
            `INSERT INTO devices (device_code, device_type_id, location_id, organism_id, status_id)
             VALUES (?, ?, ?, ?, ?)`,
            [device_code, device_type_id, location_id, organism_id || null, status_id]
        );
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// ----------------- UPDATE device -----------------
router.put('/:id', authMiddleware, checkPermission('devices.update'), async (req, res, next) => {
    const { id } = req.params;
    const { device_code, device_type_id, location_id, organism_id, status_id } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query(
            `UPDATE devices SET device_code=?, device_type_id=?, location_id=?, organism_id=?, status_id=? WHERE id=?`,
            [device_code, device_type_id, location_id, organism_id || null, status_id, id]
        );
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// ----------------- DELETE device -----------------
router.delete('/:id', authMiddleware, checkPermission('devices.delete'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM devices WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
