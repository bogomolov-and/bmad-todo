import { FastifyInstance } from 'fastify';

import { healthResponse200 } from '../../../openapi/route-schemas';

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/health',
    {
      schema: {
        response: { 200: healthResponse200 },
      },
    },
    async () => {
      return { data: { status: 'ok' as const } };
    },
  );
}
