import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const routerSubspecies = express.Router();

// GET /subspecies?species_id=
routerSubspecies.get('/', async (req, res, next) => {
    const { species_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        const sql = species_id ? 'SELECT * FROM subspecies WHERE species_id=?' : 'SELECT * FROM subspecies';
        const subspecies = species_id ? await conn.query(sql, [species_id]) : await conn.query(sql);
        res.json(subspecies);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// POST /subspecies
routerSubspecies.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { species_id, name } = req.body;
    if (!species_id) return res.status(400).json({ message: 'species_id required' });
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO subspecies (species_id, name) VALUES (?, ?)', [species_id, name || null]);
        res.status(201).json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// PUT /subspecies/:id
routerSubspecies.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { species_id, name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE subspecies SET species_id=?, name=? WHERE id=?', [species_id, name || null, id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE /subspecies/:id
routerSubspecies.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM subspecies WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default routerSubspecies
