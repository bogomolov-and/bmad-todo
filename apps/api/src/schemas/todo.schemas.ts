import { z } from 'zod';

/** Documented in `apps/api/README.md` — aligns with API validation and PRD text field. */
export const TODO_DESCRIPTION_MAX_LENGTH = 500;

/** Plain todo text: required, bounded length (API request bodies). */
export const todoDescriptionSchema = z
  .string()
  .min(1, 'Description is required')
  .max(TODO_DESCRIPTION_MAX_LENGTH, `Description must be at most ${TODO_DESCRIPTION_MAX_LENGTH} characters`);

/** `POST /api/todos` JSON body. */
export const todoCreateBodySchema = z.object({
  description: todoDescriptionSchema,
});

/** `PATCH /api/todos/:id` — at least one field (routes may refine further in Epic 2). */
export const todoPatchBodySchema = z
  .object({
    description: todoDescriptionSchema.optional(),
    completed: z.boolean().optional(),
  })
  .refine((v) => v.description !== undefined || v.completed !== undefined, {
    message: 'Provide at least one of description or completed',
  });

/**
 * Single todo in JSON responses (`camelCase`, ISO 8601 datetime string for `createdAt`).
 * Validate outbound payloads at route boundaries in Epic 2.
 */
export const todoResponseSchema = z.object({
  id: z.uuid(),
  description: z.string().max(TODO_DESCRIPTION_MAX_LENGTH),
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const todoListResponseSchema = z.array(todoResponseSchema);

export type TodoCreateBody = z.infer<typeof todoCreateBodySchema>;
export type TodoPatchBody = z.infer<typeof todoPatchBodySchema>;
export type TodoResponse = z.infer<typeof todoResponseSchema>;
