import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

router.use('/diet_types', createCrudRoutes('diet_types', 'dietTypes'));
router.use('/habitat_types', createCrudRoutes('habitat_types', 'habitatTypes'));
router.use('/climate_zones', createCrudRoutes('climate_zones', 'climateZones'));
router.use('/activity_patterns', createCrudRoutes('activity_patterns', 'activityPatterns'));
router.use('/reproduction_types', createCrudRoutes('reproduction_types', 'reproductionTypes'));
router.use('/difficulty_levels', createCrudRoutes('difficulty_levels', 'difficultyLevels'));


// -------------------- FK VALIDATION (FIXED) --------------------
async function validateForeignKeys(conn, animalTraits, plantTraits) {
    const errors = [];

    async function check(table, id, name) {
        if (id == null) return;
        const rows = await conn.query(`SELECT id FROM ${table} WHERE id = ?`, [id]);
        if (!rows.length) errors.push(`${name}=${id} is invalid`);
    }

    if (animalTraits) {
        await check('diet_types', animalTraits.animal_diet_type_id, 'animal_diet_type_id');
        await check('activity_patterns', animalTraits.activity_pattern_id, 'activity_pattern_id');
        await check('reproduction_types', animalTraits.reproduction_type_id, 'reproduction_type_id');
        await check('habitat_types', animalTraits.habitat_type_id, 'habitat_type_id');
        await check('climate_zones', animalTraits.climate_zone_id, 'climate_zone_id');
        await check('difficulty_levels', animalTraits.difficulty_level_id, 'difficulty_level_id');
    }

    if (plantTraits) {
        await check('habitat_types', plantTraits.habitat_type_id, 'plant habitat_type_id');
        await check('climate_zones', plantTraits.climate_zone_id, 'plant climate_zone_id');
        await check('difficulty_levels', plantTraits.difficulty_level_id, 'plant difficulty_level_id');
    }

    return errors;
}


// -------------------- GET ALL --------------------
router.get('/', authMiddleware, checkPermission('organisms.read'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        const rows = await conn.query(`
            SELECT oc.id, oc.description, s.name AS subspecies, sp.common_name, sp.latin_name,
                   g.name AS genus, f.name AS family, c.name AS class, k.name AS kingdom
            FROM organism_catalog oc
            LEFT JOIN subspecies s ON oc.subspecies_id = s.id
            LEFT JOIN species sp ON s.species_id = sp.id
            LEFT JOIN genera g ON sp.genus_id = g.id
            LEFT JOIN families f ON g.family_id = f.id
            LEFT JOIN organism_classes c ON f.class_id = c.id
            LEFT JOIN kingdoms k ON c.kingdom_id = k.id
        `);
        res.json(rows);
    } catch (e) { next(e); } finally { if (conn) conn.release(); }
});


// -------------------- GET BY ID --------------------
router.get('/:id', authMiddleware, checkPermission('organisms.read'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();

        const orgRows = await conn.query(`
            SELECT oc.id, oc.description, s.name AS subspecies, sp.common_name, sp.latin_name,
                   g.name AS genus, f.name AS family, c.name AS class, k.name AS kingdom
            FROM organism_catalog oc
                     LEFT JOIN subspecies s ON oc.subspecies_id = s.id
                     LEFT JOIN species sp ON s.species_id = sp.id
                     LEFT JOIN genera g ON sp.genus_id = g.id
                     LEFT JOIN families f ON g.family_id = f.id
                     LEFT JOIN organism_classes c ON f.class_id = c.id
                     LEFT JOIN kingdoms k ON c.kingdom_id = k.id
            WHERE oc.id = ?
        `, [id]);

        if (!orgRows.length) return res.status(404).json({ message: 'Organism not found' });

        const animalRows = await conn.query(`SELECT * FROM animal_traits WHERE organism_id = ?`, [id]);
        const plantRows = await conn.query(`SELECT * FROM plant_traits WHERE organism_id = ?`, [id]);

        res.json({
            ...orgRows[0],
            animalTraits: animalRows[0] || null,
            plantTraits: plantRows[0] || null
        });

    } catch (e) { next(e); } finally { if (conn) conn.release(); }
});


// -------------------- CREATE --------------------
router.post('/', authMiddleware, checkPermission('organisms.create'), async (req, res, next) => {
    const { subspecies_id, description, animalTraits, plantTraits } = req.body;
    let conn;

    try {
        conn = await getConnection();
        await conn.beginTransaction();

        const fkErrors = await validateForeignKeys(conn, animalTraits, plantTraits);
        if (fkErrors.length) return res.status(400).json({ errors: fkErrors });

        const result = await conn.query(
            `INSERT INTO organism_catalog (subspecies_id, description) VALUES (?, ?)`,
            [subspecies_id, description || null]
        );

        const organismId = result.insertId;

        if (animalTraits) await insertTraits(conn, 'animal_traits', organismId, animalTraits);
        if (plantTraits) await insertTraits(conn, 'plant_traits', organismId, plantTraits);

        await conn.commit();
        res.status(201).json({ id: organismId });

    } catch (e) {
        if (conn) await conn.rollback();
        next(e);
    } finally { if (conn) conn.release(); }
});


// -------------------- UPDATE --------------------
router.put('/:id', authMiddleware, checkPermission('organisms.update'), async (req, res, next) => {
    const { id } = req.params;
    const { subspecies_id, description, animalTraits, plantTraits } = req.body;
    let conn;

    try {
        conn = await getConnection();
        await conn.beginTransaction();

        const fkErrors = await validateForeignKeys(conn, animalTraits, plantTraits);
        if (fkErrors.length) return res.status(400).json({ errors: fkErrors });

        await conn.query(
            `UPDATE organism_catalog SET subspecies_id=?, description=? WHERE id=?`,
            [subspecies_id, description || null, id]
        );

        if (animalTraits) await upsertTraits(conn, 'animal_traits', id, animalTraits);
        if (plantTraits) await upsertTraits(conn, 'plant_traits', id, plantTraits);

        await conn.commit();
        res.json({ message: 'Organism updated' });

    } catch (e) {
        if (conn) await conn.rollback();
        next(e);
    } finally { if (conn) conn.release(); }
});


// -------------------- DELETE --------------------
router.delete('/:id', authMiddleware, checkPermission('organisms.delete'), async (req, res, next) => {
    let conn;
    try {
        conn = await getConnection();
        await conn.query(`DELETE FROM organism_catalog WHERE id = ?`, [req.params.id]);
        res.json({ message: 'Deleted' });
    } catch (e) { next(e); } finally { if (conn) conn.release(); }
});


// -------------------- TRAITS HELPERS --------------------
async function insertTraits(conn, table, organismId, data) {
    const keys = Object.keys(data);
    const values = keys.map(k => data[k] ?? null);
    const placeholders = keys.map(() => '?').join(',');
    await conn.query(
        `INSERT INTO ${table} (organism_id, ${keys.join(',')}) VALUES (?, ${placeholders})`,
        [organismId, ...values]
    );
}

async function upsertTraits(conn, table, organismId, data) {
    const existing = await conn.query(`SELECT organism_id FROM ${table} WHERE organism_id = ?`, [organismId]);
    const keys = Object.keys(data);
    const values = keys.map(k => data[k] ?? null);

    if (existing.length) {
        const set = keys.map(k => `${k}=?`).join(',');
        await conn.query(`UPDATE ${table} SET ${set} WHERE organism_id=?`, [...values, organismId]);
    } else {
        await insertTraits(conn, table, organismId, data);
    }
}


// -------------------- REFERENCE CRUD (FIXED) --------------------
function createCrudRoutes(table, perm) {
    const r = express.Router();

    r.get('/', authMiddleware, checkPermission(`${perm}.read`), async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();
            res.json(await conn.query(`SELECT * FROM ${table}`));
        } catch (e) { next(e); } finally { if (conn) conn.release(); }
    });

    r.get('/:id', authMiddleware, checkPermission(`${perm}.read`), async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();
            const rows = await conn.query(`SELECT * FROM ${table} WHERE id=?`, [req.params.id]);
            if (!rows.length) return res.status(404).json({ message: 'Not found' });
            res.json(rows[0]);
        } catch (e) { next(e); } finally { if (conn) conn.release(); }
    });

    return r;
}

export default router;
