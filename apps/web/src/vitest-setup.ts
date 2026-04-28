import * as matchers from 'vitest-axe/matchers';
import { afterAll, afterEach, beforeAll, expect } from 'vitest';

import { resetMswTodoStore } from './test/handlers';
import { server } from './test/msw-server';

expect.extend(matchers);

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  resetMswTodoStore();
  server.resetHandlers();
  server.close();
  server.listen({ onUnhandledRequest: 'error' });
});

afterAll(() => {
  server.close();
});
