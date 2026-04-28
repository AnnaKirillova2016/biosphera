// server/routes/images.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import { getConnection } from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { checkPermission } from '../middleware/rbac.js';

const router = express.Router();

// Настройка хранения файлов
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/images'),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);
        cb(null, `${name}-${Date.now()}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // максимум 10 МБ
    fileFilter: (req, file, cb) => {
        if (!['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(path.extname(file.originalname).toLowerCase())) {
            return cb(new Error('Только изображения разрешены'));
        }
        cb(null, true);
    }
});

// ----------------- Загрузка изображения -----------------
router.post(
    '/files',
    authMiddleware,                   // пользователь авторизован
    checkPermission('upload_image'),  // проверка права
    upload.single('image'),
    async (req, res) => {
        if (!req.file) return res.status(400).json({ message: 'Файл не загружен' });

        const description = req.body.description || '';
        const filePath = `/files/images/${req.file.filename}`;

        try {
            const conn = await getConnection();
            await conn.query(
                'INSERT INTO images (file_path, description) VALUES (?, ?)',
                [filePath, description]
            );
            res.json({ message: 'Файл загружен', filePath });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
);

// ----------------- Получение списка изображений -----------------
router.get(
    '/',
    authMiddleware,
    checkPermission('view_images'),
    async (req, res) => {
        try {
            const conn = await getConnection();
            const [rows] = await conn.query('SELECT * FROM images ORDER BY uploaded_at DESC');
            res.json(rows);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
);

router.get(
    '/:id',
    authMiddleware,
    checkPermission('view_images'),
    async (req, res) => {
        try {
            const conn = await getConnection();
            const [rows] = await conn.query('SELECT * FROM images WHERE id = ?', [req.params.id]);
            if (!rows.length) return res.status(404).json({ message: 'Изображение не найдено' });
            res.json(rows[0]);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
);

router.put(
    '/:id',
    authMiddleware,
    checkPermission('edit_image'),
    upload.single('image'),
    async (req, res) => {
        const { description } = req.body;
        const imageId = req.params.id;

        try {
            const conn = await getConnection();
            const [rows] = await conn.query('SELECT * FROM images WHERE id = ?', [imageId]);
            if (!rows.length) return res.status(404).json({ message: 'Изображение не найдено' });

            let filePath = rows[0].file_path;

            // если загружен новый файл, заменяем старый
            if (req.file) {
                const fs = await import('fs');
                const oldPath = `.${filePath}`;
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); // удаляем старый файл
                filePath = `/files/images/${req.file.filename}`;
            }

            await conn.query(
                'UPDATE images SET file_path = ?, description = ? WHERE id = ?',
                [filePath, description || rows[0].description, imageId]
            );

            res.json({ message: 'Изображение обновлено', filePath });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
);

router.delete(
    '/:id',
    authMiddleware,
    checkPermission('delete_image'),
    async (req, res) => {
        const imageId = req.params.id;

        try {
            const conn = await getConnection();
            const [rows] = await conn.query('SELECT * FROM images WHERE id = ?', [imageId]);
            if (!rows.length) return res.status(404).json({ message: 'Изображение не найдено' });

            const fs = await import('fs');
            const filePath = `.${rows[0].file_path}`;
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath); // удаляем файл

            await conn.query('DELETE FROM images WHERE id = ?', [imageId]);
            res.json({ message: 'Изображение удалено' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
    }
);


export default router;
