import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';

test.use({ hasTouch: true });

function useSoftware(page: Page) {
  return page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
}

async function openDecoder(page: Page) {
  await page.goto('/lab/cipher/');
  const device = page.getByLabel('Decodificador de cilindros 3D');
  const canvas = device.locator('canvas');
  await expect(canvas).toHaveAttribute('data-scene-ready', 'true');
  await device.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = (await canvas.boundingBox())!;
  return {
    canvas, outputs: device.locator('output'),
    plus: (n: number) => device.getByRole('button', { name: 'Aumentar rotor ' + n }),
    minus: (n: number) => device.getByRole('button', { name: 'Diminuir rotor ' + n }),
    x: (n: number) => box.x + box.width * (.22 + (n-1)*.28),
    y: box.y + box.height*.48,
    pitch: box.height*.1985,
  };
}

// Read the ink in the software depth projection, excluding brass rails and
// cell dividers. An overlaid DOM digit, or a bare turning drum, fails here.
async function inkCenter(canvas: Locator, row: number) {
  const ink = await canvas.evaluate((element: HTMLCanvasElement, center) => {
    const w = element.width;
    const data = element.getContext('2d')!.getImageData(0,0,w,w).data;
    let count = 0, sum = 0;
    for (let y = Math.round((center-.071)*w); y < (center+.071)*w; y++) {
      for (let x = Math.round(.165*w); x < .275*w; x++) {
        const pixel = (y*w + x)*4;
        if (data[pixel+3] && data[pixel] < 55) { sum += y; count++; }
      }
    }
    return { area: count/(w*w), y: sum/(w*count) };
  }, row);
  expect(ink.area).toBeGreaterThan(.001);
  return ink.y;
}

test('The same physical figures follow a partial drag through zero without a text swap', async ({ page }) => {
  await useSoftware(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { canvas, outputs, plus, minus, x, y, pitch } = await openDecoder(page);
  await expect(canvas).toHaveAttribute('data-renderer', 'software');
  await expect(plus(1)).toBeEmpty();
  await expect(minus(1)).toBeEmpty();
  await expect(outputs).toHaveText(['0','0','0']);
  const zero = await inkCenter(canvas,.48);
  const nine = await inkCenter(canvas,.66);
  await page.mouse.move(x(1),y);
  await page.mouse.down();
  await page.mouse.move(x(1),y-.28*pitch);
  await expect(outputs.first()).toHaveText('0');
  const offset = await inkCenter(canvas,.425);
  expect(zero-offset).toBeGreaterThan(.035);
  expect(zero-offset).toBeLessThan(.075);
  expect(await inkCenter(canvas,.615)).toBeLessThan(nine-.022);
  await page.mouse.move(x(1),y-.63*pitch);
  await expect(outputs).toHaveText(['9','0','0']);
  expect(await inkCenter(canvas,.355)).toBeLessThan(offset-.045);
  await page.mouse.up();
  await plus(1).tap();
  await expect(outputs).toHaveText(['0','0','0']);
  expect(await inkCenter(canvas,.48)).toBeCloseTo(zero, 3);
});

test('Grabbing a moving rotor holds its visible pose until release', async ({ page }) => {
  await useSoftware(page);
  await page.clock.install();
  const { canvas, outputs, minus, x, y } = await openDecoder(page);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 3000));
  const zero = await inkCenter(canvas,.48);
  await minus(1).press('Enter');
  await page.clock.fastForward(38);
  const moving = await inkCenter(canvas,.39);
  expect(moving).toBeLessThan(zero-.055);
  expect(moving).toBeGreaterThan(zero-.135);
  await page.mouse.move(x(1),y);
  await page.mouse.down();
  await page.clock.fastForward(320);
  expect(await inkCenter(canvas,.39)).toBeCloseTo(moving, 3);
  await page.mouse.up();
  await page.clock.fastForward(320);
  await expect(outputs).toHaveText(['9','0','0']);
  expect(await inkCenter(canvas,.29)).toBeLessThan(moving-.055);
});

test('A captured drag can cross several teeth, reverse and unlock once without an extra click', async ({ page }) => {
  const { outputs, plus, minus, x, y, pitch } = await openDecoder(page);
  await page.mouse.move(x(1), y+pitch);
  await page.mouse.down();
  await page.mouse.move(x(2), y-1.85*pitch);
  await expect(outputs).toHaveText(['7','0','0']);
  await page.mouse.move(x(1), y-1.1*pitch);
  await expect(outputs).toHaveText(['8','0','0']);
  await page.mouse.up();
  await expect(outputs).toHaveText(['8','0','0']);
  await minus(1).tap();
  await expect(outputs.first()).toHaveText('7');
  await page.mouse.move(x(2), y-pitch);
  await page.mouse.down();
  await page.mouse.move(x(2), y+2.06*pitch);
  await page.mouse.up();
  await expect(outputs).toHaveText(['7','3','0']);
  await page.mouse.move(x(3), y-pitch);
  await page.mouse.down();
  await page.mouse.move(x(3), y+1.2*pitch);
  await page.mouse.up();
  await expect(outputs).toHaveText(['7','3','1']);
  await expect(page.getByText('Destravado', { exact: true })).toBeVisible();
  await expect(plus(3)).toBeDisabled();
  await expect(minus(1)).toBeDisabled();
});

test('Touch, keys and a cancelled drag keep the same accessible rotor value', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { outputs, plus, minus, x, y, pitch } = await openDecoder(page);
  const second = page.getByRole('status', { name: 'Rotor 2', exact: true });
  await page.touchscreen.tap(x(2), y+pitch*.9);
  await expect(second).toHaveText('9');
  await plus(2).press('ArrowUp');
  await expect(second).toHaveText('0');
  await plus(2).press('Space');
  await minus(2).press('Enter');
  await minus(2).press('ArrowDown');
  await expect(second).toHaveText('9');
  const grip = page.getByRole('group', { name: 'Cilindro 2' });
  await grip.evaluate(el => {
    el.addEventListener('pointerdown', e => el.setAttribute('data-pointer', String((e as PointerEvent).pointerId)), { once:true });
  });
  await page.mouse.move(x(2),y);
  await page.mouse.down();
  await page.mouse.move(x(2),y+.25*pitch);
  await grip.dispatchEvent('pointercancel', { pointerId: Number(await grip.getAttribute('data-pointer')) });
  await page.mouse.move(x(2),y+pitch);
  await page.mouse.up();
  await expect(outputs).toHaveText(['0','9','0']);
  await plus(2).tap();
  await expect(second).toHaveText('0');
});
