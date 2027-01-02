import { hapticPatterns as cue } from '../../../engine/src/components/hardware/haptics';
import { expect, test } from '../fixtures';
import { pulses, recordHaptics } from '../haptics';

test('The receiver only follows the right knob and needs a full second at rest', async ({ page }) => {
  await recordHaptics(page);
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/tuner/');
  const radio = page.getByLabel('Rádio de ondas curtas 3D');
  const dial = radio.getByRole('slider', { name: 'Frequência' });
  await expect(dial).toHaveValue('41');
  await expect(radio.getByRole('slider')).toHaveCount(1);
  await expect(radio.getByRole('button')).toHaveCount(0);
  await expect(radio.locator('img, svg')).toHaveCount(0);
  await radio.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await expect(radio.locator('canvas')).toHaveAttribute('data-scene-ready', 'true');
  const face = (await radio.boundingBox())!;
  const box = (await dial.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThan(face.x + face.width / 2);
  const radius = box.width * .38;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const left = face.x + box.width;
  await page.mouse.move(left, y + 10);
  await page.mouse.down();
  await page.mouse.move(left, y - 50, { steps: 3 });
  await page.mouse.up();
  // A swipe across the printed scale must never act as a linear slider.
  await page.mouse.move(left, face.y + face.height * .34);
  await page.mouse.down();
  await page.mouse.move(x, face.y + face.height * .34, { steps: 3 });
  await page.mouse.up();
  await expect(dial).toHaveValue('41');
  expect(await pulses(page)).toEqual([]);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 5000));

  // Follow the grip through the correct station, pause without releasing, then leave it.
  const turn = async (n: number) => {
    const angle = (n / 99 - .5) * 5 * Math.PI / 3;
    // Firefox truncates fractional mouse coordinates. On the small dial one
    // pixel at either end of this relative gesture can change the station.
    await page.mouse.move(Math.round(x + radius * Math.sin(angle)), Math.round(y - radius * Math.cos(angle)));
  };
  await turn(41);
  await page.mouse.down();
  await turn(58);
  await turn(73);
  await expect(dial).toHaveValue('73');
  await page.clock.fastForward(1300);
  expect(await pulses(page)).toEqual([cue.radio, cue.band]);
  await expect(dial).toBeEnabled();
  await turn(86);
  await page.mouse.up();
  await page.clock.fastForward(1400);
  await expect(dial).toHaveValue('86');
  expect(await pulses(page)).toEqual([cue.radio]);
  await expect(dial).toBeEnabled();

  // Even a one-step adjustment inside the tolerance starts a new listening period.
  await dial.fill('73');
  await page.clock.fastForward(820);
  await expect(dial).toBeEnabled();
  await dial.press('ArrowLeft');
  await expect(dial).toHaveValue('72');
  await page.clock.fastForward(999);
  expect(await pulses(page)).toEqual([cue.band, cue.radio]);
  await expect(dial).toBeEnabled();
  await page.clock.fastForward(1);
  expect(await pulses(page)).toEqual([cue.success]);
  await expect(dial).toBeDisabled();
  await expect(page.locator('article [data-status]')).toHaveAttribute('data-status', 'solved');
});

test('Without WebGL the travelling needle and accessible band follow the same knob', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.goto('/lab/tuner/');
  const radio = page.getByLabel('Rádio de ondas curtas 3D');
  const dial = radio.getByRole('slider', { name: 'Frequência' });
  const canvas = radio.locator('canvas[data-renderer="software"]');
  await expect(canvas).toHaveAttribute('data-scene-ready', 'true');
  await radio.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const needle = () => canvas.evaluate((el: HTMLCanvasElement) => {
    const { width, height } = el;
    const data = el.getContext('2d')!.getImageData(0, Math.round(height*.3), width, Math.round(height*.08)).data;
    const columns: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 165 && data[i+1] < 75 && data[i+2] < 60) columns.push((i/4) % width);
    }
    if (!columns.length) throw new Error('Missing red index on the tuning scale');
    return (Math.max(...columns) + Math.min(...columns)) / (2*width);
  });
  await dial.press('Home');
  await expect(dial).toHaveAttribute('aria-valuetext', 'Banda 0');
  const start = await needle();
  await dial.press('End');
  await expect(dial).toHaveAttribute('aria-valuetext', 'Banda 99');
  const end = await needle();
  expect(start).toBeLessThan(.2);
  expect(end).toBeGreaterThan(.8);
  await dial.press('ArrowLeft');
  await expect(dial).toHaveValue('98');
  expect(await needle()).toBeCloseTo(start + (end-start)*98/99, 2);
  const box = (await dial.boundingBox())!;
  await page.mouse.click(box.x + box.width*.88, box.y + box.height*.5);
  await expect(dial).toHaveValue('79');
  await expect(radio.getByLabel('Frequência atual')).toHaveText('79');
  expect(await needle()).toBeCloseTo(start + (end-start)*79/99, 2);
});
