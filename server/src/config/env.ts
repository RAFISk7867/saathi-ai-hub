import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/saathi_ai_hub'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default('saathi-dev-access-secret-change-in-production-2026'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('saathi-dev-refresh-secret-change-in-production-2026'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  ALLOW_DEMO_FALLBACK: z.string().optional().default('true'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional().default('noreply@saathiaihub.example'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  DEMO_ADMIN_EMAIL: z.string().email().default('admin@saathiaihub.demo'),
  DEMO_ADMIN_PASSWORD: z.string().default('SaathiAdmin!2026'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const isProduction = parsed.data.NODE_ENV === 'production';

export const env = {
  ...parsed.data,
  isProduction,
  isTest: parsed.data.NODE_ENV === 'test',
  hasGeminiKey: Boolean(parsed.data.GEMINI_API_KEY && parsed.data.GEMINI_API_KEY.trim().length > 10),
  hasMongoUri: Boolean(parsed.data.MONGODB_URI && parsed.data.MONGODB_URI.trim().length > 0),
  hasSmtpConfig: Boolean(parsed.data.SMTP_HOST && parsed.data.SMTP_USER && parsed.data.SMTP_PASS),
  hasCloudinaryConfig: Boolean(
    parsed.data.CLOUDINARY_CLOUD_NAME &&
      parsed.data.CLOUDINARY_API_KEY &&
      parsed.data.CLOUDINARY_API_SECRET
  ),
  // Never allow silent demo fallbacks in production mode
  allowDemoFallback: !isProduction && parsed.data.ALLOW_DEMO_FALLBACK !== 'false',
};
