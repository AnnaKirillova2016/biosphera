import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

const toBool = v => v === true || v === 'true' || v === 1 || v === '1';


// -------------------- HELPERS --------------------

const buildBulkInsert = (rows) => {
    const placeholders = rows.map(() => '(?, ?)').join(',');
    const values = rows.flat();
    return { placeholders, values };
};

// -------------------- LIST ALL --------------------

router.get('/',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            const {
                page = 1,
                limit = 20,
                importance,
                search
            } = req.query;

            const offset = (page - 1) * limit;
            conn = await getConnection();

            const where = [];
            const params = [];

            if (importance) {
                where.push('n.importance_id = ?');
                params.push(importance);
            }

            if (search) {
                where.push('(n.title LIKE ? OR n.message LIKE ?)');
                params.push(`%${search}%`, `%${search}%`);
            }

            const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

            const [[{ total }]] = await conn.query(
                `SELECT COUNT(*) as total FROM notifications n ${whereClause}`,
                params
            );

            const rows = await conn.query(`
                SELECT
                    n.*,
                    i.name as importance,
                    (SELECT COUNT(*) FROM notification_users nu WHERE nu.notification_id=n.id) as user_count,
                    (SELECT COUNT(*) FROM notification_devices nd WHERE nd.notification_id=n.id) as device_count,
                    (SELECT COUNT(*) FROM notification_users nu WHERE nu.notification_id=n.id AND nu.is_read=1) as read_count
                FROM notifications n
                LEFT JOIN importance_levels i ON i.id = n.importance_id
                ${whereClause}
                ORDER BY n.created_at DESC
                LIMIT ? OFFSET ?
            `, [...params, +limit, offset]);

            res.json({
                data: rows,
                pagination: {
                    page: +page,
                    limit: +limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (e) {
            next(e);
        } finally {
            conn?.release();
        }
    }
);

// -------------------- BY USER --------------------

router.get('/user/:userId',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            const { userId } = req.params;
            const { unreadOnly } = req.query;

            conn = await getConnection();

            const unread = toBool(unreadOnly)
                ? 'AND (nu.is_read = 0 OR nu.is_read IS NULL)'
                : '';

            const rows = await conn.query(`
                SELECT n.*, nu.is_read, nu.read_at
                FROM notification_users nu
                JOIN notifications n ON n.id = nu.notification_id
                WHERE nu.user_id = ?
                ${unread}
                ORDER BY n.created_at DESC
            `, [userId]);

            res.json(rows);

        } catch (e) {
            next(e);
        } finally {
            conn?.release();
        }
    }
);

// -------------------- BY DEVICE --------------------

router.get('/device/:deviceId',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const rows = await conn.query(`
                SELECT n.*
                FROM notification_devices nd
                JOIN notifications n ON n.id = nd.notification_id
                WHERE nd.device_id = ?
                ORDER BY n.created_at DESC
            `, [req.params.deviceId]);

            res.json(rows);

        } catch (e) {
            next(e);
        } finally {
            conn?.release();
        }
    }
);

// -------------------- CREATE --------------------

router.post('/',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            const { title, message, importance_id, device_ids = [], user_ids = [] } = req.body;

            conn = await getConnection();
            await conn.beginTransaction();

            const [{ insertId }] = await conn.query(
                'INSERT INTO notifications (title, message, importance_id) VALUES (?, ?, ?)',
                [title, message, importance_id || null]
            );

            if (device_ids.length) {
                const rows = device_ids.map(d => [insertId, d]);
                const { placeholders, values } = buildBulkInsert(rows);
                await conn.query(
                    `INSERT INTO notification_devices (notification_id, device_id) VALUES ${placeholders}`,
                    values
                );
            }

            if (user_ids.length) {
                const rows = user_ids.map(u => [insertId, u]);
                const { placeholders, values } = buildBulkInsert(rows);
                await conn.query(
                    `INSERT INTO notification_users (notification_id, user_id) VALUES ${placeholders}`,
                    values
                );
            }

            await conn.commit();
            res.status(201).json({ id: insertId });

        } catch (e) {
            await conn?.rollback();
            next(e);
        } finally {
            conn?.release();
        }
    }
);

// -------------------- ASSIGN / UNASSIGN --------------------

router.post('/:id/assign/user/:userId',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        const conn = await getConnection();
        await conn.query(
            `INSERT IGNORE INTO notification_users (notification_id, user_id) VALUES (?, ?)`,
            [req.params.id, req.params.userId]
        );
        conn.release();
        res.json({ message: 'Assigned to user' });
    }
);

router.delete('/:id/unassign/user/:userId',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        const conn = await getConnection();
        await conn.query(
            `DELETE FROM notification_users WHERE notification_id=? AND user_id=?`,
            [req.params.id, req.params.userId]
        );
        conn.release();
        res.json({ message: 'Unassigned from user' });
    }
);

// -------------------- MARK READ --------------------

router.patch('/:id/read',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            await conn.query(`
                UPDATE notification_users
                SET is_read=1, read_at=CURRENT_TIMESTAMP
                WHERE notification_id=? AND user_id=?
            `, [req.params.id, req.user.id]);

            res.json({ message: 'Marked as read' });

        } catch (e) {
            next(e);
        } finally {
            conn?.release();
        }
    }
);

// -------------------- GET MY --------------------

router.get(
    '/my',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();
            const userId = req.user.id;

            const notifications = await conn.query(
                `
                    SELECT
                        n.id,
                        n.title,
                        n.message,
                        il.duration,
                        n.created_at,
                        n.importance_id,
                        il.name AS importance_name,
                        un.is_read
                    FROM notifications n
                             JOIN notification_users un
                                  ON un.notification_id = n.id
                             LEFT JOIN importance_levels il
                                       ON n.importance_id = il.id
                    WHERE un.user_id = ?
                      AND un.is_read = 0
                    ORDER BY n.created_at DESC
                `,
                [userId]
            );

            res.json(notifications);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

router.get(
    '/my/all',
    authMiddleware,
    checkPermission('notifications.read'),
    async (req, res, next) => {
        let conn;
        try {
            conn = await getConnection();

            const data = await conn.query(
                `
                    SELECT
                        n.id,
                        n.title,
                        n.message,
                        n.created_at,
                        n.importance_id,
                        il.name AS importance_name,
                        un.is_read
                    FROM notifications n
                             JOIN notification_users un
                                  ON un.notification_id = n.id
                             LEFT JOIN importance_levels il
                                       ON n.importance_id = il.id
                    WHERE un.user_id = ?
                    ORDER BY n.created_at DESC
                `,
                [req.user.id]
            );

            res.json(data);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

export default router;
