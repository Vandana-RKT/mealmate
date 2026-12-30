import { Router } from 'express';
import multer from 'multer';
import cloudinary from './cloudinary.js';
import { Recipe } from './models.js';
import { fail } from './auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, done) =>
    done(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)),
});

export const photos = Router();

photos.post('/:id', upload.single('photo'), async (req, res) => {
  if (!req.file) return fail(res, 400, 'Choose a JPG, PNG or WebP image');
  const recipe = await Recipe.findOne({ _id: req.params.id, owner: req.userId });
  if (!recipe) return fail(res, 404, 'Recipe not found');

  const file = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  const result = await cloudinary.uploader.upload(file, { folder: 'mealmate' });

  const oldId = recipe.imageId;
  recipe.imageUrl = result.secure_url;
  recipe.imageId = result.public_id;
  await recipe.save();
  if (oldId) await cloudinary.uploader.destroy(oldId).catch(console.error);

  res.json({ success: true, data: recipe });
});