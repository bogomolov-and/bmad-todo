import { parseApiErrorBody } from './api-error';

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

/**
 * GET JSON from the API. Non-OK responses throw {@link ApiError} from the error envelope.
 */
export async function apiGetJson<T>(path: string): Promise<ApiSuccess<T>> {
  const url = joinUrl(path);
  const res = await fetch(url);
  const text = await res.text();
  let json: unknown;
  try {
    json = text.length > 0 ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw parseApiErrorBody(json);
  }

  return json as ApiSuccess<T>;
}
