import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// GET /animal-traits/:organism_id
router.get('/:organism_id', async (req, res, next) => {
    const { organism_id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const traits = await conn.query('SELECT * FROM animal_traits WHERE organism_id=?', [organism_id]);
        if (!traits.length) return res.status(404).json({ message: 'Traits not found' });
        res.json(traits[0]);
    } catch (err) {
        next(err);
    } finally {
        if (conn) conn.release();
    }
});

export default router;
