import { describe, expect, it } from 'vitest';

import { formatTodoCreatedAtForDisplay } from './format-todo-created-at';

describe('formatTodoCreatedAtForDisplay', () => {
  it('returns em dash for invalid ISO strings', () => {
    expect(formatTodoCreatedAtForDisplay('')).toBe('—');
    expect(formatTodoCreatedAtForDisplay('not-a-date')).toBe('—');
  });

  it('returns a non-empty localized string for valid ISO datetimes', () => {
    const out = formatTodoCreatedAtForDisplay('2026-04-28T12:00:00.000Z');
    expect(out.length).toBeGreaterThan(4);
    expect(out).not.toBe('—');
  });
});
