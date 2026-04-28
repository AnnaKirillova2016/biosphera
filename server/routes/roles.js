import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

router.use(authMiddleware);

//
// GET /roles?active=true
//
router.get(
    '/',
    checkPermission('roles.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const { active } = req.query;

            let query = 'SELECT id, name, is_active FROM roles';
            const params = [];

            if (active !== undefined) {
                query += ' WHERE is_active = ?';
                params.push(active === 'true' ? 1 : 0);
            }

            const roles = await conn.query(query, params);
            res.json(roles);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// GET /roles/:id
//
router.get(
    '/:id',
    checkPermission('roles.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const rows = await conn.query(
                'SELECT id, name, is_active FROM roles WHERE id = ?',
                [req.params.id]
            );

            if (!rows.length) {
                return res.status(404).json({ message: 'Role not found' });
            }

            res.json(rows[0]);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// POST /roles
//
router.post(
    '/',
    checkPermission('roles.create'),
    async (req, res, next) => {
        let conn;
        try {
            const { name } = req.body;

            if (!name) {
                return res.status(400).json({ message: 'Role name required' });
            }

            conn = await getConnection();

            await conn.query(
                'INSERT INTO roles (name) VALUES (?)',
                [name]
            );

            res.status(201).json({ message: 'Role created' });
        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Role already exists' });
            }
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// PUT /roles/:id
//
router.put(
    '/:id',
    checkPermission('roles.update'),
    async (req, res, next) => {
        let conn;
        try {
            const { name, is_active } = req.body;

            conn = await getConnection();

            await conn.query(
                `UPDATE roles
                 SET name = COALESCE(?, name),
                     is_active = COALESCE(?, is_active)
                 WHERE id = ?`,
                [name ?? null, is_active ?? null, req.params.id]
            );

            res.json({ message: 'Role updated' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// DELETE /roles/:id   (мягкое удаление)
//
router.delete(
    '/:id',
    checkPermission('roles.delete'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            await conn.query(
                'UPDATE roles SET is_active = 0 WHERE id = ?',
                [req.params.id]
            );

            res.json({ message: 'Role deactivated' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// GET /roles/:id/permissions
//
router.get(
    '/:id/permissions',
    checkPermission('roles.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const rows = await conn.query(
                `SELECT p.id, p.code, p.description
                 FROM role_permissions rp
                 JOIN permissions p ON rp.permission_id = p.id
                 WHERE rp.role_id = ?`,
                [req.params.id]
            );

            res.json(rows);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

//
// PUT /roles/:id/permissions
//
router.put(
    '/:id/permissions',
    checkPermission('roles.update'),
    async (req, res, next) => {
        let conn;
        try {
            const { permissions } = req.body;

            if (!Array.isArray(permissions)) {
                return res.status(400).json({ message: 'permissions must be array' });
            }

            conn = await getConnection();

            const perms = await conn.query(
                `SELECT id FROM permissions WHERE code IN (?)`,
                [permissions]
            );

            const permIds = perms.map(p => p.id);

            await conn.query(
                'DELETE FROM role_permissions WHERE role_id = ?',
                [req.params.id]
            );

            if (permIds.length) {
                const values = permIds.map(id => [req.params.id, id]);
                await conn.batch(
                    'INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
                    values
                );
            }

            res.json({ message: 'Role permissions updated' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

export default router;
