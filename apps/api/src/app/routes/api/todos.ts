import { FastifyInstance } from 'fastify';
import { z, ZodError } from 'zod';
import { getPrisma } from '../../../lib/prisma';
import {
  createTodoBody,
  deleteTodoResponse200,
  listTodosResponse200,
  patchTodoBodySchema,
  singleTodoResponse200,
  todoIdParams,
} from '../../../openapi/route-schemas';
import { createTodo, listTodos, removeTodoById, updateTodoById } from '../../../services/todos.service';
import {
  todoCreateBodySchema,
  todoListResponseSchema,
  todoPatchBodySchema,
  todoResponseSchema,
} from '../../../schemas/todo.schemas';

function firstZodIssueMessage(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Invalid request';
  const prefix = issue.path.length ? `${issue.path.join('.')}: ` : '';
  return `${prefix}${issue.message}`;
}

export default async function todoRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/todos',
    {
      schema: {
        response: { 200: listTodosResponse200 },
      },
    },
    async (request) => {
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
  },
  );

  fastify.post(
    '/todos',
    {
      schema: {
        body: createTodoBody,
        response: { 201: singleTodoResponse200 },
      },
    },
    async (request, reply) => {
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
  },
  );

  fastify.patch(
    '/todos/:id',
    {
      schema: {
        params: todoIdParams,
        body: patchTodoBodySchema,
        response: { 200: singleTodoResponse200 },
      },
    },
    async (request, reply) => {
    const rawId = (request.params as { id: string })['id'];
    const idParsed = z.uuid().safeParse(rawId);
    if (!idParsed.success) {
      throw fastify.httpErrors.badRequest(firstZodIssueMessage(idParsed.error));
    }

    const bodyParsed = todoPatchBodySchema.safeParse(request.body);
    if (!bodyParsed.success) {
      throw fastify.httpErrors.badRequest(firstZodIssueMessage(bodyParsed.error));
    }

    const prisma = getPrisma();
    const result = await updateTodoById(prisma, idParsed.data, bodyParsed.data);
    if (!result.ok) {
      throw fastify.httpErrors.notFound('Todo not found');
    }

    const parsed = todoResponseSchema.safeParse(result.todo);
    if (!parsed.success) {
      request.log.error({
        event: 'todo.update.schema_mismatch',
        issues: parsed.error.flatten(),
      });
      throw fastify.httpErrors.internalServerError();
    }

    request.log.info({
      event: 'todo.updated',
      todoId: parsed.data.id,
    });

    return reply.send({ data: parsed.data });
  },
  );

  fastify.delete(
    '/todos/:id',
    {
      schema: {
        params: todoIdParams,
        response: { 200: deleteTodoResponse200 },
      },
    },
    async (request, reply) => {
    const rawId = (request.params as { id: string })['id'];
    const idParsed = z.uuid().safeParse(rawId);
    if (!idParsed.success) {
      throw fastify.httpErrors.badRequest(firstZodIssueMessage(idParsed.error));
    }

    const prisma = getPrisma();
    const result = await removeTodoById(prisma, idParsed.data);
    if (!result.ok) {
      throw fastify.httpErrors.notFound('Todo not found');
    }

    request.log.info({
      event: 'todo.deleted',
      todoId: idParsed.data,
    });

    return reply.send({ data: null });
  },
  );
}
