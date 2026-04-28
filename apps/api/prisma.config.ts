import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

const here = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(here, '../../.env') });
loadEnv({ path: resolve(here, '.env') });

/** Matches `.env.example` / Compose so `prisma generate` works before `.env` exists. */
const databaseUrl =
  process.env['DATABASE_URL'] ??
  'postgresql://todo:todo@localhost:5432/todo';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
