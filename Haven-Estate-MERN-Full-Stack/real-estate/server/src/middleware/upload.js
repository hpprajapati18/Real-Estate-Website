import fs from 'fs';
import path from 'path';
import multer from 'multer';
import AppError from '../utils/AppError.js';

const uploadDirectory = path.resolve('uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const safeBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-z0-9-]/gi, '-')
      .toLowerCase()
      .slice(0, 60);
    callback(null, `${Date.now()}-${safeBase}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter = (_req, file, callback) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return callback(new AppError('Only JPG, PNG, and WebP images are allowed', 400));
  }
  callback(null, true);
};

export const uploadPropertyImages = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
}).array('images', 8);
