export type ApiErrorShape = {
  code: string;
  message: string;
  details?: unknown;
};

export class ApiError extends Error {
  readonly code: string;
  readonly details?: unknown;

  constructor(shape: ApiErrorShape) {
    super(shape.message);
    this.name = 'ApiError';
    this.code = shape.code;
    this.details = shape.details;
  }
}

/**
 * Parse API JSON error body `{ error: { code, message, details? } }`.
 * Falls back to a generic shape when the payload is missing or malformed.
 */
export function parseApiErrorBody(json: unknown): ApiError {
  if (typeof json !== 'object' || json === null || !('error' in json)) {
    return new ApiError({
      code: 'UNKNOWN_ERROR',
      message: 'Request failed',
    });
  }

  const envelope = (json as { error: unknown }).error;
  if (typeof envelope !== 'object' || envelope === null) {
    return new ApiError({
      code: 'UNKNOWN_ERROR',
      message: 'Request failed',
    });
  }

  const e = envelope as Record<string, unknown>;
  const code = typeof e['code'] === 'string' ? e['code'] : 'UNKNOWN_ERROR';
  const message =
    typeof e['message'] === 'string' && e['message'].length > 0
      ? e['message']
      : 'Request failed';
  const details = 'details' in e ? e['details'] : undefined;

  return new ApiError(
    details !== undefined ? { code, message, details } : { code, message },
  );
}
