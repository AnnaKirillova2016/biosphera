import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

router.get('/', authMiddleware, checkPermission('view_habitat_types'), async(req,res,next)=>{
    let conn;
    try{
        conn = await getConnection();
        const rows = await conn.query('SELECT * FROM habitat_types');
        res.json(rows);
    }catch(err){next(err);} finally{if(conn) conn.release();}
});

router.get('/:id', authMiddleware, checkPermission('view_habitat_types'), async(req,res,next)=>{
    const {id} = req.params;
    let conn;
    try{
        conn = await getConnection();
        const [row] = await conn.query('SELECT * FROM habitat_types WHERE id=?',[id]);
        if(!row) return res.status(404).json({message:'Not found'});
        res.json(row);
    }catch(err){next(err);} finally{if(conn) conn.release();}
});

router.post('/', authMiddleware, checkPermission('create_habitat_types'), async(req,res,next)=>{
    const {habitat_name} = req.body;
    let conn;
    try{
        conn = await getConnection();
        const result = await conn.query('INSERT INTO habitat_types(habitat_name) VALUES (?)',[habitat_name]);
        res.json({id: result.insertId});
    }catch(err){next(err);} finally{if(conn) conn.release();}
});

router.put('/:id', authMiddleware, checkPermission('update_habitat_types'), async(req,res,next)=>{
    const {id} = req.params;
    const {habitat_name} = req.body;
    let conn;
    try{
        conn = await getConnection();
        await conn.query('UPDATE habitat_types SET habitat_name=? WHERE id=?',[habitat_name,id]);
        res.json({message:'Updated'});
    }catch(err){next(err);} finally{if(conn) conn.release();}
});

router.delete('/:id', authMiddleware, checkPermission('delete_habitat_types'), async(req,res,next)=>{
    const {id} = req.params;
    let conn;
    try{
        conn = await getConnection();
        await conn.query('DELETE FROM habitat_types WHERE id=?',[id]);
        res.json({message:'Deleted'});
    }catch(err){next(err);} finally{if(conn) conn.release();}
});

export default router;
