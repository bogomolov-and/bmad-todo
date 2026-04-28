import type { FastifyError } from 'fastify';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';

function errorCode(statusCode: number, err: FastifyError): string {
  if (statusCode === 404) return 'NOT_FOUND';
  if (statusCode === 400) return 'BAD_REQUEST';
  if (statusCode === 401) return 'UNAUTHORIZED';
  if (statusCode === 403) return 'FORBIDDEN';
  if (statusCode === 409) return 'CONFLICT';
  if (typeof err.code === 'string' && err.code.startsWith('FST_')) {
    return 'BAD_REQUEST';
  }
  return 'INTERNAL_ERROR';
}

function clientSafeMessage(err: FastifyError, statusCode: number): string {
  if (statusCode >= 500) {
    return 'An unexpected error occurred';
  }
  if (err.message && err.message.length > 0) {
    return err.message;
  }
  return 'Request failed';
}

function sendError(
  reply: FastifyReply,
  statusCode: number,
  body: { code: string; message: string; details?: unknown },
) {
  if (reply.sent) {
    return;
  }
  void reply.status(statusCode).send({ error: body });
}

export default fp(
  async function (fastify: FastifyInstance) {
    fastify.setErrorHandler(
      (err: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
        const raw = err.statusCode;
        const statusCode =
          typeof raw === 'number' && raw >= 400 && raw < 600 ? raw : 500;
        const requestId = request.id;
        const route = request.routeOptions?.url ?? `${request.method} ${request.url.split('?')[0]}`;

        request.log.error({
          err,
          event: 'http.request.error',
          requestId,
          route,
          statusCode,
        });

        const code = errorCode(statusCode, err);
        const message = clientSafeMessage(err, statusCode);
        const validation =
          'validation' in err && err.validation !== undefined
            ? err.validation
            : undefined;
        const details = statusCode < 500 ? validation : undefined;

        sendError(reply, statusCode, {
          code,
          message,
          ...(details !== undefined ? { details } : {}),
        });
      },
    );

    fastify.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
      const requestId = request.id;
      const route = request.routeOptions?.url ?? `${request.method} ${request.url.split('?')[0]}`;
      request.log.warn({
        event: 'http.request.not_found',
        requestId,
        route,
        statusCode: 404,
      });
      sendError(reply, 404, {
        code: 'NOT_FOUND',
        message: 'Route not found',
      });
    });
  },
  { name: 'error-handler' },
);
