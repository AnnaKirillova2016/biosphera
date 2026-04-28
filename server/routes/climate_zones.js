import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET all
router.get('/', authMiddleware, checkPermission('view_climate_zones'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM climate_zones');
        res.json(rows);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET by ID
router.get('/:id', authMiddleware, checkPermission('view_climate_zones'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [row] = await conn.query('SELECT * FROM climate_zones WHERE id=?', [id]);
        if (!row) return res.status(404).json({ message: 'Not found' });
        res.json(row);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE
router.post('/', authMiddleware, checkPermission('create_climate_zones'), async (req, res, next) => {
    const { zone_name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO climate_zones(zone_name) VALUES (?)', [zone_name]);
        res.json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE
router.put('/:id', authMiddleware, checkPermission('update_climate_zones'), async (req, res, next) => {
    const { id } = req.params;
    const { zone_name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE climate_zones SET zone_name=? WHERE id=?', [zone_name, id]);
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE
router.delete('/:id', authMiddleware, checkPermission('delete_climate_zones'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM climate_zones WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
