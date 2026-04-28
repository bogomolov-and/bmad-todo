import { describe, expect, it } from 'vitest';
import { ApiError, parseApiErrorBody } from './api-error';

describe('parseApiErrorBody', () => {
  it('parses a valid API error envelope', () => {
    const err = parseApiErrorBody({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
        details: { path: '/x' },
      },
    });
    expect(err).toBeInstanceOf(ApiError);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Route not found');
    expect(err.details).toEqual({ path: '/x' });
  });

  it('parses envelope without details', () => {
    const err = parseApiErrorBody({
      error: { code: 'BAD_REQUEST', message: 'Invalid input' },
    });
    expect(err.code).toBe('BAD_REQUEST');
    expect(err.message).toBe('Invalid input');
    expect(err.details).toBeUndefined();
  });

  it('falls back when JSON is not an object', () => {
    const err = parseApiErrorBody(null);
    expect(err.code).toBe('UNKNOWN_ERROR');
    expect(err.message).toBe('Request failed');
  });

  it('falls back when error field is malformed', () => {
    const err = parseApiErrorBody({ error: 'nope' });
    expect(err.code).toBe('UNKNOWN_ERROR');
  });

  it('uses defaults when code or message are wrong types', () => {
    const err = parseApiErrorBody({ error: { code: 1, message: '' } });
    expect(err.code).toBe('UNKNOWN_ERROR');
    expect(err.message).toBe('Request failed');
  });
});
