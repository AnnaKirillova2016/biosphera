import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const routerSpecies = express.Router();

// GET /species?genus_id=
routerSpecies.get('/', async (req, res, next) => {
    const { genus_id } = req.query;
    let conn;
    try {
        conn = await getConnection();
        const sql = genus_id ? 'SELECT * FROM species WHERE genus_id=?' : 'SELECT * FROM species';
        const species = genus_id ? await conn.query(sql, [genus_id]) : await conn.query(sql);
        res.json(species);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// POST /species
routerSpecies.post('/', authMiddleware, checkPermission('create_taxonomy'), async (req, res, next) => {
    const { genus_id, latin_name, common_name } = req.body;
    if (!genus_id || !latin_name) return res.status(400).json({ message: 'genus_id and latin_name required' });
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO species (genus_id, latin_name, common_name) VALUES (?, ?, ?)', [genus_id, latin_name, common_name || null]);
        res.status(201).json({ id: result.insertId });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// PUT /species/:id
routerSpecies.put('/:id', authMiddleware, checkPermission('update_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    const { genus_id, latin_name, common_name } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE species SET genus_id=?, latin_name=?, common_name=? WHERE id=?', [genus_id, latin_name, common_name || null, id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE /species/:id
routerSpecies.delete('/:id', authMiddleware, checkPermission('delete_taxonomy'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM species WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default routerSpecies
