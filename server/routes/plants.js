import express from 'express';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

/** =====================
 *  PLANTS + TRAITS CRUD
 * ====================== */

// GET all plants + search
router.get('/', authMiddleware, checkPermission('view_plants'), async(req,res,next) => {
    const { search, min_height, max_height } = req.query;
    let conn;
    try {
        conn = await getConnection();
        let sql = `
            SELECT oc.id, s.name as subspecies, sp.common_name, sp.latin_name,
                   g.name as genus, f.name as family, c.name as class, k.name as kingdom,
                   pt.height_min_cm, pt.height_max_cm, pt.lifespan_min_years, pt.lifespan_max_years
            FROM organism_catalog oc
            JOIN subspecies s ON oc.subspecies_id = s.id
            JOIN species sp ON s.species_id = sp.id
            JOIN genera g ON sp.genus_id = g.id
            JOIN families f ON g.family_id = f.id
            JOIN organism_classes c ON f.class_id = c.id
            JOIN kingdoms k ON c.kingdom_id = k.id
            LEFT JOIN plant_traits pt ON pt.organism_id = oc.id
            WHERE k.name='Plantae'
        `;
        const params = [];

        if(search){ sql += ` AND (sp.common_name LIKE ? OR sp.latin_name LIKE ? OR s.name LIKE ?)`; params.push(`%${search}%`,`%${search}%`,`%${search}%`); }
        if(min_height){ sql += ` AND pt.height_max_cm >= ?`; params.push(min_height); }
        if(max_height){ sql += ` AND pt.height_min_cm <= ?`; params.push(max_height); }

        const plants = await conn.query(sql,params);
        res.json(plants);
    } catch(err){ next(err); } finally { if(conn) conn.release(); }
});

// GET plant by ID
router.get('/:id', authMiddleware, checkPermission('view_plants'), async (req, res, next) => {
    const { id } = req.params;
    let conn;
    try {
        conn = await getConnection();
        const [plant] = await conn.query(`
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
        if(!plant) return res.status(404).json({message:'Plant not found'});

        const [traits] = await conn.query('SELECT * FROM plant_traits WHERE organism_id=?',[id]);
        plant.traits = traits || null;

        res.json(plant);
    } catch(err){ next(err); } finally { if(conn) conn.release(); }
});

// CREATE plant + traits
router.post('/', authMiddleware, checkPermission('create_plants'), async(req,res,next) => {
    const { subspecies_id, traits } = req.body;
    let conn;
    try{
        conn = await getConnection();
        const result = await conn.query('INSERT INTO organism_catalog(subspecies_id) VALUES (?)',[subspecies_id]);
        const organism_id = result.insertId;

        if(traits){
            const fields = Object.keys(traits).join(',');
            const placeholders = Object.keys(traits).map(()=>'?').join(',');
            await conn.query(`INSERT INTO plant_traits(organism_id,${fields}) VALUES (?,${placeholders})`,[organism_id,...Object.values(traits)]);
        }
        res.json({id: organism_id});
    }catch(err){ next(err); } finally{ if(conn) conn.release(); }
});

// UPDATE plant + traits
router.put('/:id', authMiddleware, checkPermission('update_plants'), async(req,res,next)=>{
    const { id } = req.params;
    const { subspecies_id, traits } = req.body;
    let conn;
    try{
        conn = await getConnection();
        await conn.query('UPDATE organism_catalog SET subspecies_id=? WHERE id=?',[subspecies_id,id]);
        if(traits){
            const set = Object.keys(traits).map(f=>`${f}=?`).join(',');
            await conn.query(`UPDATE plant_traits SET ${set} WHERE organism_id=?`,[...Object.values(traits),id]);
        }
        res.json({message:'Updated'});
    }catch(err){ next(err); } finally{ if(conn) conn.release(); }
});

// DELETE plant + traits
router.delete('/:id', authMiddleware, checkPermission('delete_plants'), async(req,res,next)=>{
    const { id } = req.params;
    let conn;
    try{
        conn = await getConnection();
        await conn.query('DELETE FROM organism_catalog WHERE id=?',[id]);
        res.json({message:'Deleted'});
    }catch(err){ next(err); } finally{ if(conn) conn.release(); }
});

export default router;
