import { getConnection } from '../config/database.js';

export const checkPermission = (permissionCode) => {
    return async (req, res, next) => {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        let conn;
        try {
            conn = await getConnection();
            const rows = await conn.query(
                `SELECT 1
                 FROM user_roles ur
                 JOIN role_permissions rp ON ur.role_id = rp.role_id
                 JOIN permissions p ON rp.permission_id = p.id
                 WHERE ur.user_id=? AND ur.is_active=1 AND p.code=?`,
                [userId, permissionCode]
            );

            if (!rows.length) return res.status(403).json({ message: 'Forbidden' });
            next();
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    };
};
