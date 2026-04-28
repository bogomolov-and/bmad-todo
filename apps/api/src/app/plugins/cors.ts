import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import cors from '@fastify/cors';

const DEFAULT_DEV_ORIGINS = ['http://localhost:4200'];

function parseOrigins(): string[] {
  const raw = process.env['CORS_ORIGINS'];
  if (raw === undefined || raw.trim() === '') {
    return DEFAULT_DEV_ORIGINS;
  }
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default fp(
  async function (fastify: FastifyInstance) {
    const allowed = new Set(parseOrigins());

    await fastify.register(cors, {
      credentials: true,
      origin(origin, cb) {
        if (!origin) {
          cb(null, true);
          return;
        }
        if (allowed.has(origin)) {
          cb(null, true);
          return;
        }
        cb(null, false);
      },
    });
  },
  { name: 'cors' },
);
