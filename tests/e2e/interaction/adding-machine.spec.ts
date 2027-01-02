import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';

test.use({ hasTouch: true });

async function openSoftwareKeypad(page: Page) {
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.goto('/lab/keypad/');
  const machine = page.getByLabel('Painel de acesso 3D', { exact: true });
  await expect(machine.locator('canvas[data-renderer="software"]')).toHaveAttribute('data-scene-ready', 'true');
  await machine.scrollIntoViewIfNeeded();
  return machine;
}

async function grip(lever: Locator) {
  await lever.scrollIntoViewIfNeeded();
  const box = (await lever.boundingBox())!;
  return { x: box.x + box.width * .46, y: box.y + box.height * .17, travel: box.height * .54 };
}

test('At 320px the ivory digits line up in three columns and only C is red', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const machine = await openSoftwareKeypad(page);
  await expect(machine.getByRole('button')).toHaveCount(12);
  const keys = await machine.evaluate(element => {
    const canvas = element.querySelector('canvas')!;
    const ctx = canvas.getContext('2d')!;
    const face = canvas.getBoundingClientRect();
    return Array.from(element.querySelectorAll('button'), key => {
      const { x, y, width, height } = key.getBoundingClientRect();
      const cx = x + width / 2, cy = y + height / 2;
      // Read the material under the actual DOM caption. This catches a wrong
      // die assignment as well as an inscription that drifted off its cap.
      const [r,g,b] = ctx.getImageData((cx-face.x)*canvas.width/face.width, (cy-face.y)*canvas.height/face.height, 1, 1).data;
      return { label: key.textContent, cx, cy, width, height, r, g, b, hit: key.contains(document.elementFromPoint(cx,cy)) };
    });
  });
  expect(keys.map(k => k.label)).toEqual(['1','2','3','4','5','6','7','8','9','C','0','OK']);
  for (const [i, key] of keys.entries()) {
    expect(key.hit).toBe(true);
    expect(Math.min(key.width, key.height)).toBeGreaterThanOrEqual(44);
    if (key.label === 'OK') {
      expect(key.cx).toBeGreaterThan(keys[8].cx + keys[8].width);
      continue;
    }
    expect(Math.abs(key.cx - keys[i % 3].cx)).toBeLessThan(1);
    expect(Math.abs(key.cy - keys[Math.floor(i / 3) * 3].cy)).toBeLessThan(3);
    if (i >= 3) expect(key.cy - keys[i - 3].cy).toBeGreaterThanOrEqual(44);
    if (key.label === 'C') expect(key.r).toBeGreaterThan(2 * key.g);
    else expect(Math.min(key.r, key.g, key.b)).toBeGreaterThan(125);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const label of ['0','C','1','9','8','4','OK']) await machine.getByRole('button', { name: label, exact: true }).tap();
  await expect(machine.getByLabel('Código digitado')).toHaveText('1984');
  await expect(machine.locator('button:enabled')).toHaveCount(0);
});

test('The grip follows the pull, returns on reversal and confirms only on release', async ({ page }) => {
  const machine = await openSoftwareKeypad(page);
  const lever = machine.getByRole('button', { name: 'OK' });
  await page.keyboard.type('1234');
  await machine.getByRole('button', { name: 'C', exact: true }).press('Enter');
  await expect(machine.getByLabel('Código digitado')).toHaveText('----');
  await page.keyboard.type('1984');
  const { x, y, travel } = await grip(lever);
  // A strip through the wooden grip at its three positions. A static model
  // with a transparent confirmation button would fail this check.
  const positions = () => machine.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!;
    return [.38,.56,.75].map(h => ctx.getImageData(canvas.width * .84, canvas.height * h, 1, 1).data[0]);
  });
  const rest = await positions();
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x, y + travel / 2, { steps: 3 });
  await expect.poll(async () => {
    const [top, middle] = await positions();
    return top !== rest[0] && middle !== rest[1];
  }).toBe(true);
  await page.mouse.move(x, y + travel);
  await expect.poll(async () => (await positions())[2]).not.toBe(rest[2]);
  await expect(lever).toBeEnabled();
  await page.mouse.move(x,y);
  await page.mouse.up();
  await expect(lever).toBeEnabled();
  await expect.poll(positions).toEqual(rest);
  await expect(machine.getByLabel('Código digitado')).toHaveText('1984');

  await page.mouse.down();
  await page.mouse.move(x - 70, y + travel, { steps: 3 });
  await page.mouse.up();
  await expect(lever).toBeDisabled();
  await expect.poll(positions).toEqual(rest);
});

test('The numeric lock uses the same lever, rejects once per pull and accepts Enter on the tape', async ({ page }) => {
  await page.goto('/lab/locks/#lock-numeric');
  const section = page.locator('#lock-numeric');
  const input = section.getByLabel('Código numérico');
  const lever = section.getByRole('button', { name: 'Validar', exact: true });
  await expect(lever).toHaveCount(1);
  await expect(section.getByRole('button', { name: 'OK', exact: true })).toHaveCount(0);
  await input.fill('9999');
  const { x, y, travel } = await grip(lever);
  await section.evaluate(el => {
    let pulses = 0;
    Object.defineProperty(navigator, 'vibrate', { value: () => { el.dataset.pulses = String(++pulses); return true; } });
  });
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x,y + travel, { steps: 3 });
  await page.mouse.up();
  await expect(section.locator('[data-lock-state]')).toHaveAttribute('data-lock-state', 'error');
  await expect(section).toHaveAttribute('data-pulses', '1');
  await lever.press('Space');
  await expect(section).toHaveAttribute('data-pulses', '2');
  await input.fill('1234');
  await input.press('Enter');
  await expect(lever).toBeDisabled();
  await expect(section.locator('[data-lock-state]')).toHaveAttribute('data-lock-state', 'solved');
});
