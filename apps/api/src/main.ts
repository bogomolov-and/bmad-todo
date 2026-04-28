import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { app } from './app/app';

// Nx `@nx/js:node` runs the built file under `dist/apps/api/`; `DATABASE_URL` is not loaded unless we read `.env`.
const workspaceRoot = resolve(__dirname, '../../../');
loadEnv({ path: resolve(workspaceRoot, '.env') });
loadEnv({ path: resolve(workspaceRoot, 'apps/api/.env') });

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = Fastify({
  logger: true,
  genReqId: (req) => {
    const header = req.headers['x-request-id'];
    return typeof header === 'string' && header.length > 0 ? header : randomUUID();
  },
});

// Register your application as a normal plugin.
server.register(app);

// Start listening.
server.listen({ port, host }, (err) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  } else {
    console.log(`[ ready ] http://${host}:${port}`);
  }
});
