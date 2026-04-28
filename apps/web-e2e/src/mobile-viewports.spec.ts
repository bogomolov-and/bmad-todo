import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/** Align with `playwright.config.ts` / CI `VITE_API_URL` (IPv4 avoids ::1 issues). */
const apiBase =
  process.env['VITE_API_URL']?.replace(/\/$/, '') ?? 'http://127.0.0.1:3000';

const VIEWPORTS = [
  {
    title: '375 x 667 (mobile)',
    width: 375,
    height: 667,
    todoText: 'Viewport mobile',
  },
  {
    title: '768 x 1024 (tablet)',
    width: 768,
    height: 1024,
    todoText: 'Viewport tablet',
  },
  {
    title: '1280 x 720 (desktop)',
    width: 1280,
    height: 720,
    todoText: 'Viewport desktop',
  },
] as const;

async function waitForApiAndClearTodos(request: APIRequestContext) {
  let lastStatus = 0;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const list = await request.get(`${apiBase}/api/todos`);
    lastStatus = list.status();
    if (list.ok()) {
      const body = (await list.json()) as { data: { id: string }[] };
      for (const t of body.data) {
        const del = await request.delete(`${apiBase}/api/todos/${t.id}`);
        expect(del.ok()).toBeTruthy();
      }
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(
    `API not ready at ${apiBase}/api/todos (last HTTP ${lastStatus})`,
  );
}

async function runCrudFlow(page: Page, todoText: string) {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: /nf-todo/i }),
  ).toBeVisible();
  await expect(page.getByText(/no todos yet/i)).toBeVisible();
  await page.getByLabel(/new todo/i).fill(todoText);
  await page.getByRole('button', { name: /^add$/i }).click();
  await expect(page.getByText(todoText)).toBeVisible();
  const escaped = todoText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await page
    .getByRole('checkbox', {
      name: new RegExp(`mark "${escaped}" as done`, 'i'),
    })
    .click();
  await expect(
    page.locator('li', { hasText: todoText }).getByText('Done'),
  ).toBeVisible();
  await page
    .getByRole('button', { name: new RegExp(`delete "${escaped}"`, 'i') })
    .click();
  await expect(page.getByText(/no todos yet/i)).toBeVisible();
}

async function installListGetFailureOnceRoute(page: Page) {
  let listGets = 0;
  await page.route(
    (url) => url.toString().replace(/\/$/, '').endsWith('/api/todos'),
    async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue();
        return;
      }
      listGets += 1;
      if (listGets === 1) {
        await route.fulfill({
          status: 502,
          contentType: 'application/json',
          body: JSON.stringify({
            error: { code: 'BAD_GATEWAY', message: 'Bad gateway' },
          }),
        });
        return;
      }
      await route.continue();
    },
  );
}

test.describe('Responsive viewports (PRD §6)', () => {
  test.beforeEach(async ({ request }) => {
    await waitForApiAndClearTodos(request);
  });

  for (const vp of VIEWPORTS) {
    test.describe(vp.title, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      test('list, add, toggle, delete', async ({ page }) => {
        await runCrudFlow(page, vp.todoText);
      });

      test('list GET failure shows Retry then recovers', async ({ page }) => {
        await installListGetFailureOnceRoute(page);
        await page.goto('/');
        await expect(page.getByText(/bad gateway/i)).toBeVisible();
        await page
          .getByRole('button', { name: /retry loading todos/i })
          .click();
        await expect(page.getByText(/no todos yet/i)).toBeVisible({
          timeout: 20_000,
        });
      });
    });
  }
});
