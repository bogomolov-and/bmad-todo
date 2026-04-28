import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import cors from '@fastify/cors';

const DEFAULT_DEV_ORIGINS = ['http://localhost:4200'];

/** @fastify/cors defaults to GET,HEAD,POST only — PATCH/DELETE preflight would fail cross-origin. */
const CORS_METHODS = [
  'GET',
  'HEAD',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
] as const;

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
      methods: [...CORS_METHODS],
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
