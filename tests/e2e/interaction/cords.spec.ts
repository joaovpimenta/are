import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';

const socket = (page: Page, n: number) => page.getByRole('button', { name: new RegExp('^Tomada ' + n + ',') });
const read = (page: Page) => page.getByRole('button', { name: /Levar a fita ao decodificador/ });

async function center(el: Locator) {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

test('A loose end springs back outside the jacks. A single move never swaps two leads', async ({ page }) => {
  await page.goto('/lab/switches/');
  const board = page.getByRole('region', { name: 'Central telefônica' });
  await board.locator('[data-scene-ready]').first().waitFor();
  await board.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(board.getByText('7 cruzamentos')).toBeVisible();
  const leads = board.locator('[data-socket]');
  await expect(leads).toHaveCount(12);
  const inaccessible = await leads.evaluateAll(buttons => buttons.filter(button => {
    const rect = button.getBoundingClientRect();
    return rect.width < 44 || rect.height < 44 ||
      document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.closest('button') !== button;
  }).map(node => node.getAttribute('aria-label')));
  expect(inaccessible).toEqual([]);
  await socket(page, 2).click();
  await expect(board.getByText('Sob o fio marfim')).toBeVisible();
  await expect(socket(page, 2)).toHaveAttribute('aria-pressed', 'false');
  await socket(page, 2).dragTo(socket(page, 6));
  await expect(socket(page, 6)).toHaveAccessibleName(/livre$/);
  await expect(socket(page, 8)).toHaveAccessibleName(/outra ponta em 2$/);

  const start = await center(socket(page, 10));
  const outside = await center(board);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(outside.x, outside.y, { steps: 4 });
  await expect(socket(page, 10)).toHaveAttribute('aria-pressed', 'true');
  await expect(board.getByText('Encaixe em 6 ou 7')).toBeVisible();
  await page.mouse.up();
  await expect(board.getByText('Fora da tomada')).toBeVisible();
  await socket(page, 10).dragTo(socket(page, 1));
  await expect(board.getByText('Tomada ocupada')).toBeVisible();
  await expect(socket(page, 1)).toHaveAccessibleName(/outra ponta em 4$/);
  await expect(socket(page, 2)).toHaveAccessibleName(/outra ponta em 8$/);
  await socket(page, 10).dragTo(socket(page, 6));
  await expect(board.getByText('5 cruzamentos')).toBeVisible();
  await expect(socket(page, 3)).toHaveAccessibleName(/outra ponta em 6$/);
  await expect(socket(page, 10)).toHaveAccessibleName(/livre$/);
  await expect(board.getByRole('button', { name: /livre$/ })).toHaveCount(2);
  await expect(read(page)).toHaveCount(0);

  // Jump across the barrier in one event. The lead must stop before release.
  const loose = await center(socket(page, 3));
  const across = await center(socket(page, 10));
  await page.mouse.move(loose.x, loose.y);
  await page.mouse.down();
  await page.mouse.move(across.x, across.y);
  await expect(board.getByText('Fio vermelho bloqueia')).toBeVisible();
  await expect(socket(page, 3)).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.up();
  await expect(socket(page, 3)).toHaveAttribute('aria-pressed', 'false');
  await expect(socket(page, 3)).toHaveAccessibleName(/outra ponta em 6$/);
  await expect(socket(page, 10)).toHaveAccessibleName(/livre$/);
  await page.getByRole('button', { name: 'Resetar sessão' }).click();
  await expect(board.getByText('7 cruzamentos')).toBeVisible();
});

test('The tape takes its combination to the drums and survives a trip through the Lab', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.goto('/lab/switches/');
  await socket(page, 10).press('Space');
  await socket(page, 10).press('ArrowRight');
  await expect(socket(page, 11)).toBeFocused();
  await socket(page, 11).press('Escape');
  await expect(socket(page, 10)).toHaveAttribute('aria-pressed', 'false');
  for (const n of [10, 6, 3]) await socket(page, n).press('Space');
  await expect(socket(page, 10)).toHaveAccessibleDescription('Caminho bloqueado');
  await socket(page, 10).press('Enter');
  await expect(page.getByText('Fio vermelho bloqueia')).toBeVisible();
  await expect(socket(page, 3)).toHaveAccessibleName(/outra ponta em 6$/);
  for (const n of [3, 7, 1, 3, 5, 10]) await socket(page, n).press('Space');
  await expect(socket(page, 2)).toBeDisabled();
  await read(page).press('Enter');
  await expect(page).toHaveURL(/\/lab\/cipher\/$/);
  await expect(page.getByText(/A fita da central diz 7 · 3 · 1/)).toBeVisible();
  await page.goBack();
  await expect(read(page)).toContainText('7 3 1');
  await expect(socket(page, 5)).toHaveAccessibleName(/livre$/);
});

test('Uncross leads on the phone, then open the decoder from the released tape inside the room', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium' || process.env.ARE_HAS_TOUCH !== '1', 'Chromium native touch input');
  await page.goto('/lab/sala/');
  await page.getByRole('button', { name: 'Índice da sala' }).tap();
  await page.getByRole('button', { name: 'Central telefônica' }).tap();
  const board = page.getByRole('region', { name: 'Central telefônica' });
  await expect(board.locator('canvas[data-scene-ready]')).toBeVisible();
  await board.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const finger = await page.context().newCDPSession(page);
  const drag = async (cancel: boolean, a = 10, b = 6) => {
    const from = await center(socket(page, a));
    const to = await center(socket(page, b));
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (const t of [.16, .43, .8, 1]) {
      await finger.send('Input.dispatchTouchEvent', { type: 'touchMove',
        touchPoints: [{ x: from.x + t * (to.x - from.x), y: from.y + t * (to.y - from.y) }] });
    }
    await finger.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
  };
  try {
    await drag(true);
    await expect(board.getByText('7 cruzamentos')).toBeVisible();
    await drag(false);
    await expect(board.getByText('5 cruzamentos')).toBeVisible();
    await drag(false, 3, 10);
    await expect(board.getByText('Fio vermelho bloqueia')).toBeVisible();
    await expect(socket(page, 10)).toHaveAccessibleName(/livre$/);
  } finally {
    await finger.detach();
  }
  for (const n of [3, 7, 1, 3, 5, 10]) await socket(page, n).tap();
  await read(page).tap();
  await expect(page.getByRole('dialog', { name: 'Decodificador de cilindros' })).toBeVisible();
  await expect(page.getByText(/A fita da central diz 7 · 3 · 1/)).toBeVisible();
});
