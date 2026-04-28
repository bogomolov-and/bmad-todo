import { FastifyInstance } from 'fastify';
import { getPrisma } from '../../../lib/prisma';
import { listTodos } from '../../../services/todos.service';
import { todoListResponseSchema } from '../../../schemas/todo.schemas';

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
}
