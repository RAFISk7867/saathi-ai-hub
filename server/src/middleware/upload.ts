import multer from 'multer';
import { AppError } from '../utils/errors';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const medicineImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        AppError.badRequest(
          'Unsupported image format. Please upload a JPG, PNG, or WebP image.'
        ) as unknown as Error
      );
    }
    cb(null, true);
  },
});
