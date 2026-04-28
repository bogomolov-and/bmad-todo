import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const apiBase =
  process.env['VITE_API_URL']?.replace(/\/$/, '') ?? 'http://127.0.0.1:3000';

/** Story 5-10: five distinct journeys (empty+axe, create, toggle, delete, list error) — CI counts with `mobile-viewports.spec.ts`. */
test.describe('Todo MVP flows', () => {
  test.beforeEach(async ({ request }) => {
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
  });

  test('empty list shows guidance and shell passes axe', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { level: 1, name: /nf-todo/i }),
    ).toBeVisible();

    await expect(page.getByText(/no todos yet/i)).toBeVisible();
    await expect(
      page.getByText(/add a task using the field above/i),
    ).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations, JSON.stringify(axe.violations, null, 2)).toEqual([]);
  });

  test('user can create a todo from empty list', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel(/new todo/i).fill('E2E create journey');
    await page.getByRole('button', { name: /^add$/i }).click();
    await expect(page.getByText('E2E create journey')).toBeVisible();
  });

  test('user can mark a todo complete', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel(/new todo/i).fill('E2E toggle journey');
    await page.getByRole('button', { name: /^add$/i }).click();
    await page
      .getByRole('checkbox', {
        name: /mark "e2e toggle journey" as done/i,
      })
      .click();
    await expect(
      page.locator('li', { hasText: 'E2E toggle journey' }).getByText('Done'),
    ).toBeVisible();
  });

  test('user can delete a todo and return to empty state', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByLabel(/new todo/i).fill('E2E delete journey');
    await page.getByRole('button', { name: /^add$/i }).click();
    await page
      .getByRole('button', {
        name: /delete "e2e delete journey"/i,
      })
      .click();
    await expect(page.getByText(/no todos yet/i)).toBeVisible();
  });

  test('list GET failure shows Retry then recovers', async ({ page }) => {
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
