import { defineConfig } from 'prisma/config';

/** Prisma CLI config for container image build (no monorepo `.env` paths). */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url:
      process.env['DATABASE_URL'] ??
      'postgresql://todo:todo@127.0.0.1:5432/todo',
  },
});
