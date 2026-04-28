import { ApiError, parseApiErrorBody } from './api-error';

function apiBaseUrl(): string {
  const base = import.meta.env['VITE_API_URL'];
  return typeof base === 'string' ? base.replace(/\/$/, '') : '';
}

function joinUrl(path: string): string {
  const base = apiBaseUrl();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

export type ApiSuccess<T> = { data: T };

async function parseResponseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return text.length > 0 ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function ensureSuccessEnvelope(json: unknown): void {
  if (
    json === null ||
    typeof json !== 'object' ||
    !('data' in (json as object))
  ) {
    throw new ApiError({
      code: 'INVALID_RESPONSE',
      message: 'The server returned an unexpected response',
    });
  }
}

/**
 * GET JSON from the API. Non-OK responses throw {@link ApiError} from the error envelope.
 */
export async function apiGetJson<T>(path: string): Promise<ApiSuccess<T>> {
  const url = joinUrl(path);
  const res = await fetch(url);
  const json = await parseResponseJson(res);

  if (!res.ok) {
    throw parseApiErrorBody(json);
  }

  ensureSuccessEnvelope(json);
  return json as ApiSuccess<T>;
}

/**
 * POST JSON to the API. Accepts **201 Created** (and other 2xx) with `{ "data": T }`.
 * Non-OK responses throw {@link ApiError} from the error envelope.
 */
export async function apiPostJson<T>(
  path: string,
  body: unknown,
): Promise<ApiSuccess<T>> {
  const url = joinUrl(path);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await parseResponseJson(res);

  if (!res.ok) {
    throw parseApiErrorBody(json);
  }

  ensureSuccessEnvelope(json);
  return json as ApiSuccess<T>;
}

/**
 * PATCH JSON to the API. Typical **200** with `{ "data": T }`.
 * Non-OK responses throw {@link ApiError} from the error envelope.
 */
export async function apiPatchJson<T>(
  path: string,
  body: unknown,
): Promise<ApiSuccess<T>> {
  const url = joinUrl(path);
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await parseResponseJson(res);

  if (!res.ok) {
    throw parseApiErrorBody(json);
  }

  ensureSuccessEnvelope(json);
  return json as ApiSuccess<T>;
}

/**
 * DELETE from the API. Typical **200** with `{ "data": null }` for todo removal.
 * Non-OK responses throw {@link ApiError} from the error envelope.
 */
export async function apiDeleteJson<T = null>(
  path: string,
): Promise<ApiSuccess<T>> {
  const url = joinUrl(path);
  const res = await fetch(url, { method: 'DELETE' });
  const json = await parseResponseJson(res);

  if (!res.ok) {
    throw parseApiErrorBody(json);
  }

  ensureSuccessEnvelope(json);
  return json as ApiSuccess<T>;
}
