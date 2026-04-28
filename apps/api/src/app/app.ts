import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { FastifyInstance } from 'fastify';

import { isOpenApiEnabled } from '../lib/openapi-enabled';
import corsPlugin from './plugins/cors';
import errorHandlerPlugin from './plugins/error-handler';
import requestLogPlugin from './plugins/request-log';
import sensiblePlugin from './plugins/sensible';
import apiHealthRoutes from './routes/api/health';
import apiTodosRoutes from './routes/api/todos';
import rootRoutes from './routes/root';

/* eslint-disable-next-line */
export interface AppOptions { }

export async function app(fastify: FastifyInstance, opts: AppOptions) {
  // Order: sensible (httpErrors) → CORS → error envelope → request logging → routes
  await fastify.register(sensiblePlugin);
  await fastify.register(corsPlugin);
  await fastify.register(errorHandlerPlugin);
  await fastify.register(requestLogPlugin);

  if (isOpenApiEnabled()) {
    await fastify.register(swagger, {
      openapi: {
        openapi: '3.1.0',
        info: {
          title: 'nf-todo API',
          version: '1.0.0',
          description:
            'Todo MVP REST API. Success responses use `{ "data": … }`. Errors use `{ "error": { "code", "message", "details?" } }` (see global error handler).',
        },
      },
    });
  }

  await fastify.register(rootRoutes, { ...opts });
  await fastify.register(apiHealthRoutes, { prefix: '/api', ...opts });
  await fastify.register(apiTodosRoutes, { prefix: '/api', ...opts });

  if (isOpenApiEnabled()) {
    await fastify.register(swaggerUi, {
      routePrefix: '/api/docs',
      staticCSP: true,
    });
  }
}
