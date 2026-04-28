import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

/**
 * ----------------- GET all states (with filters) -----------------
 * ?device_id=
 * ?parameter_id=
 */
router.get(
    '/',
    authMiddleware,
    checkPermission('deviceParameterState.read'),
    async (req, res, next) => {
        const { device_id, parameter_id } = req.query;
        let conn;

        try {
            conn = await getConnection();

            let sql = `
                SELECT dps.*,
                       dp.parameter_name,
                       dp.unit,
                       dp.value_type,
                       u.username AS set_by_username
                FROM device_parameter_state dps
                JOIN device_parameters dp ON dps.parameter_id = dp.id
                JOIN users u ON dps.set_by_user_id = u.id
                WHERE 1=1
            `;
            const params = [];

            if (device_id) {
                sql += ' AND dps.device_id = ?';
                params.push(device_id);
            }

            if (parameter_id) {
                sql += ' AND dps.parameter_id = ?';
                params.push(parameter_id);
            }

            const rows = await conn.query(sql, params);
            res.json(rows);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

/**
 * ----------------- GET state by device + parameter -----------------
 */
router.get(
    '/:deviceId/:parameterId',
    authMiddleware,
    checkPermission('deviceParameterState.read'),
    async (req, res, next) => {
        const { deviceId, parameterId } = req.params;
        let conn;

        try {
            conn = await getConnection();

            const [row] = await conn.query(
                `SELECT * FROM device_parameter_state
                 WHERE device_id = ? AND parameter_id = ?`,
                [deviceId, parameterId]
            );

            if (!row) {
                return res.status(404).json({ message: 'State not found' });
            }

            res.json(row);
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

/**
 * ----------------- CREATE state -----------------
 * Создание начального значения
 */
router.post(
    '/',
    authMiddleware,
    checkPermission('deviceParameterState.create'),
    async (req, res, next) => {
        const {
            device_id,
            parameter_id,
            value_number,
            value_string,
            value_bool,
            value_json,
            value_datetime
        } = req.body;

        const set_by_user_id = req.user.id;
        let conn;

        try {
            conn = await getConnection();

            await conn.query(
                `INSERT INTO device_parameter_state (
                    device_id,
                    parameter_id,
                    value_number,
                    value_string,
                    value_bool,
                    value_json,
                    value_datetime,
                    set_by_user_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    device_id,
                    parameter_id,
                    value_number ?? null,
                    value_string ?? null,
                    value_bool ?? null,
                    value_json ?? null,
                    value_datetime ?? null,
                    set_by_user_id
                ]
            );

            res.json({ message: 'Created' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

/**
 * ----------------- UPDATE state -----------------
 * Перезапись текущего значения
 */
router.put(
    '/:deviceId/:parameterId',
    authMiddleware,
    checkPermission('deviceParameterState.update'),
    async (req, res, next) => {
        const { deviceId, parameterId } = req.params;
        const {
            value_number,
            value_string,
            value_bool,
            value_json,
            value_datetime
        } = req.body;

        const set_by_user_id = req.user.id;
        let conn;

        try {
            conn = await getConnection();

            await conn.query(
                `UPDATE device_parameter_state
                 SET value_number = ?,
                     value_string = ?,
                     value_bool = ?,
                     value_json = ?,
                     value_datetime = ?,
                     set_by_user_id = ?,
                     set_at = CURRENT_TIMESTAMP
                 WHERE device_id = ? AND parameter_id = ?`,
                [
                    value_number ?? null,
                    value_string ?? null,
                    value_bool ?? null,
                    value_json ?? null,
                    value_datetime ?? null,
                    set_by_user_id,
                    deviceId,
                    parameterId
                ]
            );

            res.json({ message: 'Updated' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

/**
 * ----------------- DELETE state -----------------
 */
router.delete(
    '/:deviceId/:parameterId',
    authMiddleware,
    checkPermission('deviceParameterState.delete'),
    async (req, res, next) => {
        const { deviceId, parameterId } = req.params;
        let conn;

        try {
            conn = await getConnection();

            await conn.query(
                `DELETE FROM device_parameter_state
                 WHERE device_id = ? AND parameter_id = ?`,
                [deviceId, parameterId]
            );

            res.json({ message: 'Deleted' });
        } catch (err) {
            next(err);
        } finally {
            if (conn) conn.release();
        }
    }
);

export default router;