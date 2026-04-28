import { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { getPrisma } from '../../../lib/prisma';
import { createTodo, listTodos } from '../../../services/todos.service';
import {
  todoCreateBodySchema,
  todoListResponseSchema,
  todoResponseSchema,
} from '../../../schemas/todo.schemas';

function firstZodIssueMessage(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Invalid request';
  const prefix = issue.path.length ? `${issue.path.join('.')}: ` : '';
  return `${prefix}${issue.message}`;
}

export default async function todoRoutes(fastify: FastifyInstance) {
  fastify.get('/todos', async (request) => {
    const prisma = getPrisma();
    const data = await listTodos(prisma);
    const parsed = todoListResponseSchema.safeParse(data);
    if (!parsed.success) {
      request.log.error({
        event: 'todo.list.schema_mismatch',
        issues: parsed.error.flatten(),
      });
      throw fastify.httpErrors.internalServerError();
    }
    return { data: parsed.data };
  });

  fastify.post('/todos', async (request, reply) => {
    const bodyParsed = todoCreateBodySchema.safeParse(request.body);
    if (!bodyParsed.success) {
      throw fastify.httpErrors.badRequest(firstZodIssueMessage(bodyParsed.error));
    }

    const prisma = getPrisma();
    const data = await createTodo(prisma, bodyParsed.data.description);
    const parsed = todoResponseSchema.safeParse(data);
    if (!parsed.success) {
      request.log.error({
        event: 'todo.create.schema_mismatch',
        issues: parsed.error.flatten(),
      });
      throw fastify.httpErrors.internalServerError();
    }

    request.log.info({
      event: 'todo.created',
      todoId: parsed.data.id,
    });

    return reply.code(201).send({ data: parsed.data });
  });
}
