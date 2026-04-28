import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

/**
 * Базовый SELECT (единый для списка и одного объекта)
 */
const BASE_SELECT = `
    SELECT 
        l.id,
        l.name,

        l.type_id,
        COALESCE(lt.name, '—') AS type_name,

        l.latitude,
        l.longitude,

        l.coordinate_system_id,
        COALESCE(cs.name, '—') AS coordinate_system_name,

        l.description,
        l.created_at,
        l.updated_at
    FROM locations l
    LEFT JOIN location_types lt ON l.type_id = lt.id
    LEFT JOIN coordinate_systems cs ON l.coordinate_system_id = cs.id
`;

/**
 * SEARCH + GET ALL
 * ?search=текст
 */
router.get('/',
    authMiddleware,
    checkPermission('locations.read'),
    async (req, res, next) => {
        const { search, type_id } = req.query;
        let conn;

        try {
            conn = await getConnection();

            let query = BASE_SELECT;
            const conditions = [];
            const params = [];

            if (search) {
                conditions.push('l.name LIKE ?');
                params.push(`%${search}%`);
            }

            if (type_id) {
                conditions.push('l.type_id = ?');
                params.push(type_id);
            }

            if (conditions.length) {
                query += ' WHERE ' + conditions.join(' AND ');
            }

            query += ' ORDER BY l.name';

            const data = await conn.query(query, params);
            res.json(data);

        } catch (err) { next(err); }
        finally { if (conn) conn.release(); }
    }
);

/**
 * GET ONE (та же структура что и список)
 */
router.get('/:id',
    authMiddleware,
    checkPermission('locations.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const data = await conn.query(
                `${BASE_SELECT} WHERE l.id = ?`,
                [req.params.id]
            );

            res.json(data[0] || null);

        } catch (err) { next(err); }
        finally { if (conn) conn.release(); }
    }
);

/**
 * CREATE
 */
router.post('/',
    authMiddleware,
    checkPermission('locations.create'),
    async (req, res, next) => {
        const {
            name,
            type_id,
            latitude,
            longitude,
            coordinate_system_id,
            description
        } = req.body;

        let conn;
        try {
            conn = await getConnection();

            await conn.query(`
                INSERT INTO locations
                (name, type_id, latitude, longitude, coordinate_system_id, description)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [name, type_id, latitude, longitude, coordinate_system_id, description]);

            res.json({ message: 'Location created' });
        } catch (err) { next(err); }
        finally { if (conn) conn.release(); }
    }
);

/**
 * UPDATE
 */
router.put('/:id',
    authMiddleware,
    checkPermission('locations.update'),
    async (req, res, next) => {
        const {
            name,
            type_id,
            latitude,
            longitude,
            coordinate_system_id,
            description
        } = req.body;

        let conn;
        try {
            conn = await getConnection();

            await conn.query(`
                UPDATE locations SET
                    name=?,
                    type_id=?,
                    latitude=?,
                    longitude=?,
                    coordinate_system_id=?,
                    description=?
                WHERE id=?
            `, [name, type_id, latitude, longitude, coordinate_system_id, description, req.params.id]);

            res.json({ message: 'Location updated' });
        } catch (err) { next(err); }
        finally { if (conn) conn.release(); }
    }
);

/**
 * DELETE
 */
router.delete('/:id',
    authMiddleware,
    checkPermission('locations.delete'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();
            await conn.query('DELETE FROM locations WHERE id=?', [req.params.id]);
            res.json({ message: 'Location deleted' });
        } catch (err) { next(err); }
        finally { if (conn) conn.release(); }
    }
);

export default router;
