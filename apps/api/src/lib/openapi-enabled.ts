/**
 * OpenAPI / Swagger UI is off in production unless explicitly enabled.
 * - `OPENAPI_ENABLED=true` → always on
 * - `OPENAPI_ENABLED=false` → always off
 * - unset → on when `NODE_ENV !== 'production'` (local dev, tests)
 */
export function isOpenApiEnabled(): boolean {
  const flag = process.env['OPENAPI_ENABLED'];
  if (flag === 'true') {
    return true;
  }
  if (flag === 'false') {
    return false;
  }
  return process.env['NODE_ENV'] !== 'production';
}
