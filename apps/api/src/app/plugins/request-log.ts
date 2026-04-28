import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(
  async function (fastify: FastifyInstance) {
    fastify.addHook('onResponse', (request, reply, done) => {
      const route =
        request.routeOptions?.url ?? `${request.method} ${request.url.split('?')[0]}`;
      request.log.info({
        event: 'http.request.complete',
        requestId: request.id,
        route,
        statusCode: reply.statusCode,
      });
      done();
    });
  },
  { name: 'request-log' },
);
