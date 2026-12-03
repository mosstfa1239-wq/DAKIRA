'use strict';

require('dotenv').config();

const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production'])
    .default('development'),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(3000),

  CORS_ORIGINS: z.string().default(''),

  DATABASE_URL: z.string().url().optional(),

  MIGRATION_SECRET: z.string().min(32).optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration.');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const config = Object.freeze({
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
});

module.exports = config;
