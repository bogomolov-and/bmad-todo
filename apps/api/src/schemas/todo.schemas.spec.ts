import { describe, it, expect } from 'vitest';
import {
  todoCreateBodySchema,
  todoDescriptionSchema,
  TODO_DESCRIPTION_MAX_LENGTH,
} from './todo.schemas';

describe('todoDescriptionSchema', () => {
  it('accepts a non-empty string within max length', () => {
    const r = todoDescriptionSchema.safeParse('Buy milk');
    expect(r.success).toBe(true);
  });

  it('rejects empty string', () => {
    const r = todoDescriptionSchema.safeParse('');
    expect(r.success).toBe(false);
  });

  it('rejects strings over max length', () => {
    const r = todoDescriptionSchema.safeParse('x'.repeat(TODO_DESCRIPTION_MAX_LENGTH + 1));
    expect(r.success).toBe(false);
  });
});

describe('todoCreateBodySchema', () => {
  it('accepts a valid create payload', () => {
    const r = todoCreateBodySchema.safeParse({ description: 'Ship Story 1.2' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.description).toBe('Ship Story 1.2');
    }
  });

  it('rejects missing description', () => {
    const r = todoCreateBodySchema.safeParse({});
    expect(r.success).toBe(false);
  });
});
