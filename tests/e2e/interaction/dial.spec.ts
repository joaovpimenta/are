import { hapticPatterns as cue } from '../../../engine/src/components/hardware/haptics';
import { expect, test } from '../fixtures';

for (const plain of [false, true]) {
  test('Dial distinguishes a detent, a repeated digit and the final bolt' + (plain ? ' without WebGL' : ' in 3D'), async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 696 });
    await page.addInitScript((fallback) => {
      if (fallback) Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
      const pulses: VibratePattern[] = [];
      const impacts: number[] = [];
      Object.defineProperty(navigator, 'vibrate', { value: (pattern: VibratePattern) => { pulses.push(pattern); return true; } });
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (when = 0) {
        const samples = this.buffer?.getChannelData(0);
        if (samples?.some(sample => Math.abs(sample) > 0.1)) impacts.push(when);
        start.call(this, when);
      };
      Object.assign(window, { dialProbe: () => ({ pulses, impacts }) });
    }, plain);

    await page.goto('/lab/dial/');
    const ring = page.getByRole('group', { name: 'Segredo do cofre' });
    const probe = () => page.evaluate(() => (window as Window & {
      dialProbe?: () => { pulses: VibratePattern[]; impacts: number[] };
    }).dialProbe!());
    await expect(ring).toBeVisible();
    await expect(page.locator('article canvas')).toHaveCount(1);
    if (plain) await expect(page.locator('article canvas')).toHaveAttribute('data-renderer', 'software');
    await expect(page.getByRole('button', { name: /Aumentar dial|Diminuir dial|controles alternativos/i })).toHaveCount(0);
    const turn = async (digit: number) => {
      const mark = ring.getByRole('button', { name: 'Girar para ' + digit });
      if (process.env.ARE_HAS_TOUCH === '1') await mark.tap();
      else await mark.click();
      if (digit !== 1) await expect(mark).toHaveAttribute('aria-pressed', 'true');
    };
    await turn(2);
    await turn(2);
    expect(await probe()).toEqual({ pulses: [cue.seat, cue.seat], impacts: [] });
    await expect(ring.getByLabel('Combinação registrada')).toHaveText('22·');
    await page.getByRole('button', { name: 'Resetar sessão' }).click();
    await turn(7);
    await turn(3);
    await turn(1);
    await expect(page.getByRole('img', { name: /Cofre aberto/ })).toBeVisible();
    if (plain) {
      const cropped = await page.locator('article canvas').evaluate(node => {
        const canvas = node as HTMLCanvasElement;
        const ctx = canvas.getContext('2d')!;
        return [0, canvas.height - 1].some(y => ctx.getImageData(0, y, canvas.width, 1).data
          .some((v, i) => i % 4 === 3 && v > 0));
      });
      expect(cropped, 'the open door should fit inside the viewport').toBe(false);
    }
    const { pulses, impacts } = await probe();
    expect(pulses).toEqual([cue.seat, cue.seat, cue.seat, cue.seat, cue.success]);
    // On Chromium inspect the actual Web Audio sample buffers and bolt timing.
    if (browserName === 'chromium') {
      expect(impacts).toHaveLength(5);
      expect(impacts[4] - impacts[3]).toBeCloseTo(0.075, 1);
    }
    await page.getByRole('button', { name: 'Resetar sessão' }).click();
    await expect(ring.locator('output')).toHaveText('02');
    expect(await probe()).toEqual({ pulses, impacts });
    await ring.getByRole('button', { name: 'Girar para 2' }).press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await expect(ring.getByLabel('Combinação registrada')).toHaveText('···');
    expect((await probe()).pulses).toEqual([...pulses, cue.tooth, cue.tooth]);
  });
}

test('Dial keeps a vertical touch on the grip through the turn', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium' || process.env.ARE_HAS_TOUCH !== '1', 'Requires Chromium native touch input');
  await page.goto('/lab/dial/');
  await expect(page.locator('canvas[data-scene-ready]')).toBeVisible();
  const ring = page.getByRole('group', { name: 'Segredo do cofre' });
  await ring.scrollIntoViewIfNeeded();
  const box = (await ring.boundingBox())!;
  const top = await page.evaluate(() => scrollY);
  const finger = await page.context().newCDPSession(page);
  try {
    for (let step = 4; step <= 10; step++) {
      const angle = step * Math.PI / 10;
      const x = box.x + box.width * (0.49 + 0.16 * Math.sin(angle));
      const y = box.y + box.height * (0.49 - 0.16 * Math.cos(angle));
      await finger.send('Input.dispatchTouchEvent', { type: step === 4 ? 'touchStart' : 'touchMove', touchPoints: [{ x, y }] });
    }
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(ring.locator('output')).toHaveText('05');
    expect(await page.evaluate(() => scrollY)).toBe(top);
  } finally {
    await finger.detach();
  }
});
