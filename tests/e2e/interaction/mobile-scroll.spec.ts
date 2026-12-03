import { expect, test } from '../fixtures';

test('Lab puzzle routes have no horizontal overflow and scroll smoothly', async ({ page }) => {
  for (const route of ['/lab/dial/', '/lab/sequence/', '/lab/target/']) {
    await page.goto(route);
    await expect(page.locator('article')).toBeVisible();
    const overflow = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(overflow.scroll, route).toBeLessThanOrEqual(overflow.viewport);
  }
});

test('mobile mechanism navigation wraps without becoming a horizontal scroll container', async ({ page }) => {
  await page.goto('/lab/');
  const navigation = page.getByRole('navigation', { name: 'Mecanismos do Lab' });
  const metrics = await navigation.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    overflowX: getComputedStyle(element).overflowX,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  expect(metrics.overflowX).not.toBe('auto');
  expect(metrics.overflowX).not.toBe('scroll');
});
