    import express from 'express';
    import { getConnection } from '../config/database.js';
    import { authMiddleware } from '../middleware/auth.js';
    import { checkPermission } from '../middleware/rbac.js';

    const router = express.Router();

    /**
     * GET all
     */
    router.get('/',
        authMiddleware,
        checkPermission('locationTypes.read'),
        async (req, res, next) => {
            let conn;
            try {
                conn = await getConnection();
                const data = await conn.query('SELECT * FROM location_types ORDER BY name');
                res.json(data);
            } catch (err) { next(err); }
            finally { if (conn) conn.release(); }
        }
    );

    /**
     * CREATE
     */
    router.post('/',
        authMiddleware,
        checkPermission('locationTypes.create'),
        async (req, res, next) => {
            const { name } = req.body;
            let conn;
            try {
                conn = await getConnection();
                await conn.query(
                    'INSERT INTO location_types (name) VALUES (?)',
                    [name]
                );
                res.json({ message: 'Location type created' });
            } catch (err) { next(err); }
            finally { if (conn) conn.release(); }
        }
    );

    /**
     * UPDATE
     */
    router.put('/:id',
        authMiddleware,
        checkPermission('locationTypes.update'),
        async (req, res, next) => {
            const { name } = req.body;
            let conn;
            try {
                conn = await getConnection();
                await conn.query(
                    'UPDATE location_types SET name=? WHERE id=?',
                    [name, req.params.id]
                );
                res.json({ message: 'Location type updated' });
            } catch (err) { next(err); }
            finally { if (conn) conn.release(); }
        }
    );

    /**
     * DELETE
     */
    router.delete('/:id',
        authMiddleware,
        checkPermission('locationTypes.delete'),
        async (req, res, next) => {
            let conn;
            try {
                conn = await getConnection();
                await conn.query(
                    'DELETE FROM location_types WHERE id=?',
                    [req.params.id]
                );
                res.json({ message: 'Location type deleted' });
            } catch (err) { next(err); }
            finally { if (conn) conn.release(); }
        }
    );

    export default router;
