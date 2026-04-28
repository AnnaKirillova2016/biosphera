import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const routerGenera = express.Router();

// GET /genera?family_id=
routerGenera.get('/', async (req, res, next) => {
    const { family_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        const sql = family_id ? 'SELECT * FROM genera WHERE family_id=?' : 'SELECT * FROM genera';
        const genera = family_id ? await conn.query(sql, [family_id]) : await conn.query(sql);
        res.json(genera);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// POST /genera
routerGenera.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { family_id, name } = req.body;
    if (!family_id || !name) return res.status(400).json({ message: 'family_id and name required' });
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO genera (family_id, name) VALUES (?, ?)', [family_id, name]);
        res.status(201).json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// PUT /genera/:id
routerGenera.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { family_id, name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE genera SET family_id=?, name=? WHERE id=?', [family_id, name, id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE /genera/:id
routerGenera.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM genera WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default routerGenera
