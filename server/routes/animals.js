import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

/** =====================
 *  ANIMALS + TRAITS CRUD
 * ====================== */

// GET all animals + search
router.get('/', authMiddleware, checkPermission('view_animals'), async (req, res, next) => {
    const { search, min_size, max_size, min_weight, max_weight } = req.query;
    let conn;
    try {
        conn = await getConnection();
        let sql = `
            SELECT oc.id, s.name as subspecies, sp.common_name, sp.latin_name,
                   g.name as genus, f.name as family, c.name as class, k.name as kingdom,
                   at.size_min_cm, at.size_max_cm, at.weight_min_kg, at.weight_max_kg, at.popularity_score
            FROM organism_catalog oc
            JOIN subspecies s ON oc.subspecies_id = s.id
            JOIN species sp ON s.species_id = sp.id
            JOIN genera g ON sp.genus_id = g.id
            JOIN families f ON g.family_id = f.id
            JOIN organism_classes c ON f.class_id = c.id
            JOIN kingdoms k ON c.kingdom_id = k.id
            LEFT JOIN animal_traits at ON at.organism_id = oc.id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            sql += ` AND (sp.common_name LIKE ? OR sp.latin_name LIKE ? OR s.name LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        if (min_size) { sql += ` AND at.size_max_cm >= ?`; params.push(min_size); }
        if (max_size) { sql += ` AND at.size_min_cm <= ?`; params.push(max_size); }
        if (min_weight) { sql += ` AND at.weight_max_kg >= ?`; params.push(min_weight); }
        if (max_weight) { sql += ` AND at.weight_min_kg <= ?`; params.push(max_weight); }

        const animals = await conn.query(sql, params);
        res.json(animals);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// GET animal by ID
router.get('/:id', authMiddleware, checkPermission('view_animals'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [animal] = await conn.query(`
            SELECT oc.id, s.name as subspecies, sp.common_name, sp.latin_name,
                   g.name as genus, f.name as family, c.name as class, k.name as kingdom
            FROM organism_catalog oc
            JOIN subspecies s ON oc.subspecies_id = s.id
            JOIN species sp ON s.species_id = sp.id
            JOIN genera g ON sp.genus_id = g.id
            JOIN families f ON g.family_id = f.id
            JOIN organism_classes c ON f.class_id = c.id
            JOIN kingdoms k ON c.kingdom_id = k.id
            WHERE oc.id=?
        `, [id]);
        if (!animal) return res.status(404).json({ message: 'Animal not found' });

        const [traits] = await conn.query('SELECT * FROM animal_traits WHERE organism_id=?', [id]);
        animal.traits = traits || null;

        res.json(animal);
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// CREATE animal + traits
router.post('/', authMiddleware, checkPermission('create_animals'), async (req, res, next) => {
    const { subspecies_id, traits } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.query('INSERT INTO organism_catalog(subspecies_id) VALUES (?)', [subspecies_id]);
        const organism_id = result.insertId;

        if (traits) {
            const fields = Object.keys(traits).join(',');
            const placeholders = Object.keys(traits).map(() => '?').join(',');
            await conn.query(`INSERT INTO animal_traits(organism_id, ${fields}) VALUES (?, ${placeholders})`,
                [organism_id, ...Object.values(traits)]);
        }
        res.json({ id: organism_id });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// UPDATE animal + traits
router.put('/:id', authMiddleware, checkPermission('update_animals'), async (req, res, next) => {
    const { id } = req.params;
    const { subspecies_id, traits } = req.body;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('UPDATE organism_catalog SET subspecies_id=? WHERE id=?', [subspecies_id, id]);

        if (traits) {
            const set = Object.keys(traits).map(f => `${f}=?`).join(',');
            await conn.query(`UPDATE animal_traits SET ${set} WHERE organism_id=?`, [...Object.values(traits), id]);
        }
        res.json({ message: 'Updated' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

// DELETE animal + traits
router.delete('/:id', authMiddleware, checkPermission('delete_animals'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        await conn.query('DELETE FROM organism_catalog WHERE id=?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); } finally { if (conn) conn.release(); }
});

export default router;
