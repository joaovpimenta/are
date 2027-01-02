import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { boxPoint } from '../helpers';

async function openPress(page: Page) {
  await page.goto('/lab/sequence/');
  const board = page.getByLabel('Carimbos de madeira', { exact: true });
  await board.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(board.locator('canvas')).toHaveAttribute('data-scene-ready','true');
  const buttons = board.getByRole('button');
  await expect(buttons).toHaveCount(6);
  const stamp = (symbol: string) => board.getByRole('button', { name: new RegExp('Símbolo ' + symbol) });
  const box = (await board.boundingBox())!;
  const target = (i: number) => ({ x: box.x + box.width*(.21875+i*.1875), y: box.y + box.height*.18 });
  const lift = async (symbol: string, slot: number) => {
    const from = (await stamp(symbol).boundingBox())!;
    const to = target(slot);
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x,to.y,{ steps: 2 });
  };
  return { board, stamp, target, lift, status: page.locator('article [data-status]') };
}

test('the matrix follows the pointer and stamps only the next registration circle', async ({ page }) => {
  const { board, stamp, lift, status } = await openPress(page);
  await expect(board.getByText(/[△◼○✦◇⬡]/)).toHaveCount(0);
  await lift('◼',2);
  await page.mouse.up();
  await expect(stamp('◼')).toHaveAttribute('aria-pressed','false');
  await expect(status).toHaveAttribute('data-status','pending');

  await lift('◼',0);
  await expect(page.getByText('Solte para carimbar.', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(stamp('◼')).toHaveAttribute('aria-pressed','false');

  await lift('◼',0);
  await page.mouse.up();
  await expect(stamp('◼')).toHaveAttribute('aria-pressed','true');
  await expect(stamp('◼')).toHaveAttribute('aria-description',/quadrado.*Ordem 1/);
  await lift('◇',0);
  await page.mouse.up();
  await expect(stamp('◇')).toHaveAttribute('aria-pressed','false');
  await lift('◇',1);
  await page.mouse.up();
  await stamp('△').click();
  await stamp('✦').press('Space');
  await expect(status).toHaveAttribute('data-status','solved');
  await expect(board.locator('button:disabled')).toHaveCount(6);
});

test('a wrong order clears the wax and allows a keyboard retry without WebGL or motion', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.addInitScript(() => { Object.defineProperty(window,'WebGL2RenderingContext',{ value:undefined }); });
  const { board, stamp, status } = await openPress(page);
  await expect(board.locator('canvas')).toHaveAttribute('data-renderer','software');
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 60_000));
  for (const mark of ['△','○','⬡','✦']) await stamp(mark).press('Enter');
  await expect(status).toHaveAttribute('data-status','error');
  await page.clock.fastForward(1000);
  await page.clock.resume();
  await expect(board.locator('[aria-pressed=true]')).toHaveCount(0);
  for (const mark of ['◼','◇','△','✦']) await stamp(mark).press('Space');
  await expect(status).toHaveAttribute('data-status','solved');
  await page.getByRole('button',{ name:'Resetar sessão' }).click();
  await expect(board.locator('[aria-pressed=true]')).toHaveCount(0);
  await expect(stamp('◼')).toBeEnabled();
});

test.describe('small touchscreen', () => {
  test.use({ hasTouch:true, viewport:{ width:320, height:720 } });
  test('touch cancellation, drag and tap use the same physical stamps', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium','Multi-step touch uses the Chromium input protocol.');
    const { board, stamp, target, status } = await openPress(page);
    const session = await page.context().newCDPSession(page);
    const from = await boxPoint(stamp('◼'),'center');
    const to = target(0);
    const scrollY = await page.evaluate(() => window.scrollY);
    for (const type of ['touchCancel','touchEnd'] as const) {
      await session.send('Input.dispatchTouchEvent',{ type:'touchStart', touchPoints:[from] });
      await session.send('Input.dispatchTouchEvent',{ type:'touchMove', touchPoints:[to] });
      await expect(page.getByText('Solte para carimbar.',{ exact:true })).toBeVisible();
      await session.send('Input.dispatchTouchEvent',{ type, touchPoints:[] });
      await expect(stamp('◼')).toHaveAttribute('aria-pressed',String(type === 'touchEnd'));
    }
    await session.detach();
    await stamp('◇').tap();
    await stamp('△').tap();
    await stamp('✦').tap();
    await expect(status).toHaveAttribute('data-status','solved');
    await expect(board.locator('[aria-pressed=true]')).toHaveCount(4);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
