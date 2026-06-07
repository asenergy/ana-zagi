import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('*'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 chars'),
  JWT_TTL: z.string().default('30d'),
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_VERIFY_SERVICE_SID: z.string().optional().default(''),
  DEV_OTP_BYPASS: z
    .string()
    .optional()
    .transform((v) => v === '1' || v === 'true'),
  R2_ACCOUNT_ID: z.string().optional().default(''),
  R2_ACCESS_KEY_ID: z.string().optional().default(''),
  R2_SECRET_ACCESS_KEY: z.string().optional().default(''),
  R2_BUCKET: z.string().optional().default(''),
  R2_PUBLIC_BASE: z.string().optional().default(''),
  PUBLIC_API_BASE: z.string().optional().default(''),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = parsed.data;
export type Config = typeof config;

export const twilioConfigured =
  !!config.TWILIO_ACCOUNT_SID &&
  !!config.TWILIO_AUTH_TOKEN &&
  !!config.TWILIO_VERIFY_SERVICE_SID;

export const r2Configured =
  !!config.R2_ACCOUNT_ID &&
  !!config.R2_ACCESS_KEY_ID &&
  !!config.R2_SECRET_ACCESS_KEY &&
  !!config.R2_BUCKET &&
  !!config.R2_PUBLIC_BASE;

export function publicApiBase(): string {
  return config.PUBLIC_API_BASE || `http://localhost:${config.PORT}`;
}

export function publicImageBase(): string {
  return r2Configured ? config.R2_PUBLIC_BASE : `${publicApiBase()}/uploads`;
}
