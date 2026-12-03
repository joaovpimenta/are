import { expect, test } from '@playwright/test';

test('catalog links to the Lab without failing on 0 active adventures', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'ARE' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir Lab/ })).toHaveAttribute('href', './lab/');
});

test('Lab exposes all 5 puzzle families and Primitives route with preset switching', async ({ page }) => {
  await page.goto('/lab/');

  await expect(page.getByRole('heading', { name: /Escolha uma família de puzzles/ })).toBeVisible();
  for (const name of ['CodeLock', 'SequenceLock', 'ToggleLock', 'DialLock', 'TargetLock', 'Primitivas de Aventura']) {
    await expect(page.getByRole('link', { name: new RegExp(name) }).first()).toBeVisible();
  }

  await page.goto('/lab/dial/');
  await expect(page.getByRole('heading', { name: 'DialLock' })).toBeVisible();
  await page.getByRole('button', { name: /Decodificador de cilindros/ }).click();
  await expect(page.getByRole('button', { name: 'Aumentar rotor 1' })).toBeEnabled();

  await page.goto('/lab/target/');
  await expect(page.getByRole('heading', { name: 'TargetLock' })).toBeVisible();
  await page.getByRole('button', { name: /Geolocalização real/ }).click();
  await expect(page.getByRole('note')).toContainText(/Standby:/);

  await page.goto('/lab/primitives/');
  await expect(page.getByRole('heading', { name: 'Primitivas de Aventura' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Chave de latão/ })).toBeVisible();
});

test('Lab solves Target virtual map and preserves session status on overview', async ({ page }) => {
  await page.goto('/lab/target/');
  await page.getByRole('button', { name: 'Selecionar alvo de teste' }).click();
  await page.getByRole('button', { name: 'Validar' }).click();

  await expect(page.locator('article [data-status="solved"]').first()).toBeVisible();
  await page.getByRole('link', { name: /Visão geral/ }).click();
  await expect(page.getByRole('link', { name: /TargetLock/ }).first().getByText('solved')).toBeVisible();
});

test('mobile Lab routes fit within 390px without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/lab/', '/lab/code/', '/lab/sequence/', '/lab/toggle/', '/lab/dial/', '/lab/target/', '/lab/primitives/']) {
    await page.goto(route);
    const bodyWidth = await page.locator('body').evaluate((element) => element.scrollWidth);
    expect(bodyWidth, route).toBeLessThanOrEqual(390);
  }
});
