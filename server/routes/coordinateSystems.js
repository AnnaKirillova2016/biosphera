import express from 'express'
import { getConnection } from '../config/database.js'
import { authMiddleware } from '../middleware/auth.js'
import { checkPermission } from '../middleware/rbac.js'

const router = express.Router()

/**
 * GET ALL
 */
router.get('/',
    authMiddleware,
    checkPermission('coordinateSystems.read'),
    async (req, res, next) => {
        let conn
        try {
            conn = await getConnection()
            const rows = await conn.query(
                `SELECT id, name FROM coordinate_systems ORDER BY name`
            )
            res.json(rows)
        } catch (err) {
            next(err)
        } finally {
            if (conn) conn.release()
        }
    }
)

/**
 * GET ONE
 */
router.get('/:id',
    authMiddleware,
    checkPermission('coordinateSystems.read'),
    async (req, res, next) => {
        let conn
        try {
            conn = await getConnection()
            const [row] = await conn.query(
                `SELECT id, name FROM coordinate_systems WHERE id=?`,
                [req.params.id]
            )
            res.json(row || null)
        } catch (err) {
            next(err)
        } finally {
            if (conn) conn.release()
        }
    }
)

/**
 * CREATE
 */
router.post('/',
    authMiddleware,
    checkPermission('coordinateSystems.create'),
    async (req, res, next) => {
        const { name } = req.body
        let conn
        try {
            conn = await getConnection()
            await conn.query(
                `INSERT INTO coordinate_systems (name) VALUES (?)`,
                [name]
            )
            res.json({ message: 'Coordinate system created' })
        } catch (err) {
            next(err)
        } finally {
            if (conn) conn.release()
        }
    }
)

/**
 * UPDATE
 */
router.put('/:id',
    authMiddleware,
    checkPermission('coordinateSystems.update'),
    async (req, res, next) => {
        const { name } = req.body
        let conn
        try {
            conn = await getConnection()
            await conn.query(
                `UPDATE coordinate_systems SET name=? WHERE id=?`,
                [name, req.params.id]
            )
            res.json({ message: 'Coordinate system updated' })
        } catch (err) {
            next(err)
        } finally {
            if (conn) conn.release()
        }
    }
)

/**
 * DELETE
 */
router.delete('/:id',
    authMiddleware,
    checkPermission('coordinateSystems.delete'),
    async (req, res, next) => {
        let conn
        try {
            conn = await getConnection()
            await conn.query(
                `DELETE FROM coordinate_systems WHERE id=?`,
                [req.params.id]
            )
            res.json({ message: 'Coordinate system deleted' })
        } catch (err) {
            next(err)
        } finally {
            if (conn) conn.release()
        }
    }
)

export default router