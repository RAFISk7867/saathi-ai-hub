import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface StoredImageResult {
  provider: 'cloudinary' | 'local-ephemeral' | 'none';
  url: string;
  publicId: string;
}

if (env.hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'medicine');

export async function uploadMedicineImage(
  buffer: Buffer,
  mimeType: string
): Promise<StoredImageResult> {
  if (env.hasCloudinaryConfig) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'saathi-ai-hub/medicine-uploads',
          resource_type: 'image',
          type: 'private', // privacy-first default
        },
        (err, result) => {
          if (err || !result) {
            return reject(err || new Error('Cloudinary upload failed'));
          }
          resolve({
            provider: 'cloudinary',
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      stream.end(buffer);
    });
  }

  if (env.isProduction) {
    logger.warn('Cloudinary is not configured in production; image processed in memory without persistent storage.');
    return { provider: 'none', url: '', publicId: '' };
  }

  // Development-only local storage fallback inside gitignored server/uploads/
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const fileName = `med-${crypto.randomBytes(8).toString('hex')}.${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);
  return {
    provider: 'local-ephemeral',
    url: `local://${fileName}`,
    publicId: fileName,
  };
}
