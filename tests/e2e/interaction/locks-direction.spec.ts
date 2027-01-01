import type { Locator, Page } from '@playwright/test';
import { hapticPatterns as cue } from '../../../engine/src/components/hardware/haptics';
import { expect, test } from '../fixtures';
import { pulses, recordHaptics } from '../haptics';

async function buttonCenter(label: Locator) {
  const point = await label.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    return { x, y, target: document.elementFromPoint(x, y)?.closest('button')?.tagName };
  });
  expect(point.target).toBe('BUTTON');
  return point;
}

async function dragBack(page: Page, button: Locator, browser: string, x: number, y: number) {
  // Release on the original button. Missing the button would also leave the sequence unchanged.
  const endX = x + 12;
  if (process.env.ARE_HAS_TOUCH !== '1') {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(endX, y, { steps: 3 });
    await page.mouse.move(x, y);
    await page.mouse.up();
  } else if (browser === 'chromium') {
    const touch = await page.context().newCDPSession(page);
    try {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (const clientX of [endX, x]) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: clientX, y }] });
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await touch.detach();
    }
  } else {
    // Playwright exposes native taps but no touch drag in WebKit or Firefox.
    await button.evaluate((element, point) => {
      const finger = {
        pointerType: 'touch', pointerId: 42, isPrimary: true,
        bubbles: true, buttons: 1, clientX: point.x, clientY: point.y,
      };
      element.dispatchEvent(new PointerEvent('pointerdown', finger));
      element.dispatchEvent(new PointerEvent('pointermove', { ...finger, clientX: point.endX }));
      element.dispatchEvent(new PointerEvent('pointermove', finger));
      element.dispatchEvent(new PointerEvent('pointerup', { ...finger, buttons: 0 }));
    }, { x, y, endX });
  }
}

async function openLock(page: Page, kind: 'direction' | 'compass') {
  // Avoid mounting adjacent WebGL scenes while testing one real lock at a time.
  await page.addInitScript((lock) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`[data-three-lock]:not([data-three-lock="${lock}"]) { display: none !important }`);
    document.adoptedStyleSheets.push(sheet);
  }, kind);
  await page.goto(`/lab/locks/#lock-${kind}`);
  const stage = page.locator(`[data-three-lock="${kind}"]`);
  await stage.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(stage.locator('canvas')).toBeVisible();
  await expect(page.locator('[data-three-lock] canvas')).toHaveCount(1);
  return stage;
}

async function expectProjected(north: Locator, east: Locator) {
  // Wait for the real targets to have distinct measured positions.
  await expect.poll(async () => {
    const [up, right] = await Promise.all([north.boundingBox(), east.boundingBox()]);
    return up && right && up.x < right.x && up.y < right.y;
  }, { message: 'North and east must be projected at distinct positions' }).toBe(true);
}

function press(page: Page, x: number, y: number) {
  return process.env.ARE_HAS_TOUCH === '1' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
}

test('Direction lock registers one arrow per tap and cancels a drag back to the same button', async ({ page, browserName }) => {
  await recordHaptics(page);
  const stage = await openLock(page, 'direction');
  const sequence = page.locator('#lock-direction [aria-label="Entrada atual"] > span');
  const up = stage.getByRole('button', { name: '↑', exact:true });
  const right = stage.getByRole('button', { name: '→', exact:true });
  await expect(stage.getByText('TOQUE NAS SETAS', { exact: true })).toBeVisible();
  await expect(stage.getByRole('button', { name: /^[↑→↓←]$/ })).toHaveCount(4);
  await expect(stage.getByText('ATIVAR BÚSSOLA')).toHaveCount(0);
  await expectProjected(up, right);

  const first = await buttonCenter(up);
  await press(page, first.x, first.y);
  await expect(sequence).toHaveText(['↑']);

  const { x, y } = await buttonCenter(right);
  await dragBack(page, right, browserName, x, y);
  await expect(sequence).toHaveText(['↑']);

  expect(await pulses(page)).toEqual([cue.compass]);
  // The same coordinates must still accept a tap after the cancelled gesture.
  await press(page, x, y);
  await expect(sequence).toHaveText(['↑', '→']);
  await expect(stage.getByText('↑ · →', { exact: true })).toBeVisible();
  await stage.getByRole('button', {name:'↓',exact:true}).press('Space');
  await stage.getByRole('button', {name:'←',exact:true}).press('Enter');
  await stage.getByRole('button', {name:'Validar'}).click();
  await expect(page.locator('#lock-direction [data-lock-state]')).toHaveAttribute('data-lock-state', 'solved');
  expect(await pulses(page)).toEqual([cue.compass, cue.compass, cue.compass, cue.success]);
  await expect(page.locator('#cadeados [href="#lock-compass"]')).toContainText('Bússola');
  await expect(page.locator('#cadeados [aria-label="Resolvido"]')).toHaveCount(1);
});

test('Compass lock keeps the activation button reachable through its labels', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      value: class extends Event {
        static async requestPermission() { return 'denied'; }
      },
    });
  });
  await recordHaptics(page);
  const stage = await openLock(page, 'compass');
  const activate = stage.getByText('ATIVAR BÚSSOLA', { exact: true });
  await expect(activate).toBeVisible();
  await expectProjected(stage.getByText('N', { exact: true }), stage.getByText('E', { exact: true }));
  const { x, y } = await buttonCenter(activate);
  await press(page, x, y);
  const message = stage.getByText('PERMISSÃO NEGADA · TOQUE NOS RUMOS');
  await expect(message).toBeVisible();
  expect(await pulses(page)).toEqual([cue.reject]);
  const south = await stage.getByText('S', { exact: true }).boundingBox();
  const notice = await message.boundingBox();
  const clear = await stage.getByText('LIMPAR', { exact: true }).boundingBox();
  expect(south!.y + south!.height).toBeLessThanOrEqual(notice!.y);
  expect(notice!.y + notice!.height).toBeLessThanOrEqual(clear!.y);
  for (const direction of ['N', 'NE', 'E', 'SE']) {
    const point = stage.getByRole('button', { name: direction, exact: true });
    if (process.env.ARE_HAS_TOUCH === '1') await point.tap();
    else await point.click();
  }
  await expect(page.locator('#lock-compass [data-lock-state]')).toHaveAttribute('data-lock-state', 'solved');
  expect(await pulses(page)).toEqual([cue.compass, cue.compass, cue.compass, cue.success]);
});

test('Direction stays reachable with the complete archive and its index on a short screen', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 728, height: 696 });
  await page.goto('/lab/locks/#lock-direction');
  await expect(page.locator('[data-three-lock]')).toHaveCount(13);
  await expect(page.locator('#cadeados a')).toHaveCount(13);
  await expect(page.locator('#lock-compass, [href="#lock-direction"]')).toHaveCount(0);
  const section = page.locator('#lock-direction');
  await expect(section).toBeInViewport();
  await section.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const stage = section.locator('[data-three-lock]');
  const up = stage.getByRole('button', {name:'↑',exact:true});
  const right = stage.getByRole('button', {name:'→',exact:true});
  await expectProjected(up, right);
  const first = await buttonCenter(up);
  await press(page, first.x, first.y);
  const sequence = section.locator('[aria-label="Entrada atual"] > span');
  await expect(sequence).toHaveText(['↑']);
  const second = await buttonCenter(right);
  await dragBack(page, right, browserName, second.x, second.y);
  await expect(sequence).toHaveText(['↑']);
  await press(page, second.x, second.y);
  await expect(sequence).toHaveText(['↑', '→']);
  await page.locator('#cadeados [href="#lock-compass"]').click();
  await expect(page.locator('#lock-compass')).toBeInViewport();
  await expect(page.locator('#lock-compass').getByRole('button', {name:'NE',exact:true})).toBeVisible();
  await expect(section).toHaveCount(0);
});
