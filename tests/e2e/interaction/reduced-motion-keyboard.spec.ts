import { expect, test } from '../fixtures';

test('reduced motion keeps DialLock functional without intermediate animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/dial/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  const increase = page.getByRole('button', { name: 'Aumentar dial' });
  await increase.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('article output').first()).toHaveText('03');
});

test('keyboard fallbacks cover Tab, Enter, Space and arrows across puzzle routes', async ({ page }) => {
  await page.goto('/lab/code/');
  const firstKey = page.getByRole('button', { name: '1', exact: true });
  await firstKey.scrollIntoViewIfNeeded();
  await firstKey.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByText(/entrada=2/)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByLabel('Código do painel').focus();
  await page.keyboard.type('1984');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Código confirmado. Acesso liberado.')).toBeVisible();

  await page.goto('/lab/toggle/');
  const north = page.getByRole('button', { name: /^NORTE:/ });
  await north.scrollIntoViewIfNeeded();
  await north.focus();
  await page.keyboard.press('Space');
  await expect(north).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/lab/dial/');
  await page.getByRole('button', { name: /Sintonizador de sinal/ }).click();
  const increaseFrequency = page.getByRole('button', { name: 'Aumentar frequência' });
  await increaseFrequency.scrollIntoViewIfNeeded();
  await increaseFrequency.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('slider', { name: 'Frequência' })).toHaveValue('42');
});
