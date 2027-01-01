import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

const labRoutes = JSON.parse(await readFile(new URL('../../lab/routes.json', import.meta.url), 'utf8')) as string[];
const base = process.env.ARE_PAGES_BASE_PATH ?? '/are/';

function pagePath(relative = '') {
  return `${base}${relative}`.replace(/\/+/g, '/');
}

test('Pages base serves the exact production build without asset 404s', async ({ page }) => {
  const response = await page.goto(pagePath());
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'ARE' })).toBeVisible();
  await page.waitForLoadState('networkidle');
});

test('Lab and adventure gallery links still reach the catalogue when the root opens the room', async ({ page }) => {
  await page.route(url => url.pathname === '/', route =>
    route.fulfill({ status: 302, headers: { location: '/lab/sala/' } }));
  for (const path of ['/lab/', '/lab/keypad/', '/echo-station/']) {
    await page.goto(path);
    const galleries = page.getByRole('link', { name: 'Galeria de aventuras', exact: true });
    await expect(galleries.first()).toBeVisible();
    for (const link of await galleries.all()) {
      await expect(link).toHaveJSProperty('pathname', '/index.html');
    }
    await galleries.first().click();
    await expect(page.getByRole('heading', { name: 'ARE', exact: true })).toBeVisible();
  }
});

for (const route of labRoutes) {
  test(`Lab ${route} survives direct refresh under the Pages base`, async ({ page }) => {
    const response = await page.goto(pagePath(`lab/${route}/`));
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('main')).toBeVisible();
    await page.reload();
    await expect(page.locator('main')).toBeVisible();
    if (route === 'sala') await expect(page.getByRole('heading', { name: 'Mesa da operadora' })).toBeVisible();
    await page.waitForLoadState('networkidle');
  });
}

test('Adventure direct route and assets work under the Pages base', async ({ page }) => {
  const response = await page.goto(pagePath('echo-station/'));
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();
  await page.waitForLoadState('networkidle');
});
