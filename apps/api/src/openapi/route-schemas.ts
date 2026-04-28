import { z } from 'zod';

import {
  todoCreateBodySchema,
  todoResponseSchema,
} from '../schemas/todo.schemas';

const openApiTarget = { target: 'openapi-3.0' as const };

function zodToSchema(schema: z.ZodType): Record<string, unknown> {
  return schema.toJSONSchema(openApiTarget) as Record<string, unknown>;
}

/** Success envelope `{ "data": T }` for Fastify `schema.response`. */
export function dataEnvelope(
  dataSchema: Record<string, unknown>,
): Record<string, unknown> {
  return {
    type: 'object',
    properties: { data: dataSchema },
    required: ['data'],
  };
}

export const healthResponse200 = dataEnvelope({
  type: 'object',
  properties: { status: { type: 'string', enum: ['ok'] } },
  required: ['status'],
});

export const listTodosResponse200 = dataEnvelope({
  type: 'array',
  items: zodToSchema(todoResponseSchema),
});

export const createTodoBody = zodToSchema(todoCreateBodySchema);

/**
 * PATCH body JSON Schema (hand-shaped): mirrors `todoPatchBodySchema` Zod intent
 * (at least one of `description` | `completed`) — `.refine()` is not expressible as JSON Schema alone.
 */
export const patchTodoBodySchema = {
  type: 'object',
  properties: {
    description: { type: 'string', minLength: 1, maxLength: 500 },
    completed: { type: 'boolean' },
  },
  minProperties: 1,
  additionalProperties: false,
} as const;

export const todoIdParams = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
  },
  required: ['id'],
} as const;

export const singleTodoResponse200 = dataEnvelope(zodToSchema(todoResponseSchema));

export const deleteTodoResponse200 = dataEnvelope({ type: 'null' });
