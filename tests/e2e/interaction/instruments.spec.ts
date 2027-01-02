import { expect, test } from '../fixtures';

test('Direct taps on the typewriter, the map and the lit rooms use one physical control per action', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 696 });
  await page.addInitScript(() => {
    const pulses: VibratePattern[] = [];
    const impacts: number[] = [];
    Object.defineProperty(navigator, 'vibrate', { value: (pattern: VibratePattern) => { pulses.push(pattern); return true; } });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0) {
      if (this.buffer?.getChannelData(0).some(value => Math.abs(value) > 0.05)) impacts.push(when);
      return start.call(this, when);
    };
    Object.assign(window, { probe: () => ({ pulses, impacts }) });
  });
  await page.goto('/are/lab/locks/#lock-password');
  const writer = page.locator('#lock-password');
  const probe = () => page.evaluate(() => (window as Window & typeof globalThis & {
    probe: () => { pulses: VibratePattern[]; impacts: number[] };
  }).probe());
  const press = async (kind: string, name: string) => {
    const key = page.locator('#lock-' + kind).getByRole('button', { name, exact: true });
    if (process.env.ARE_HAS_TOUCH === '1') await key.tap();
    else await key.click();
  };
  await expect(writer.getByRole('textbox', { name: 'Senha', exact: true })).toHaveCount(1);
  await expect(page.getByText('Controles alternativos acessíveis')).toHaveCount(0);
  for (const letter of 'atlas') await press('password', 'Tecla ' + letter);
  await expect(writer.getByRole('textbox')).toHaveValue('atlas');
  expect((await probe()).pulses).toHaveLength(5);
  expect((await probe()).impacts).toHaveLength(5);
  await press('password', 'Validar');
  await expect(writer.getByRole('status')).toContainText('Cadeado aberto');
  await expect(writer.getByRole('button', { name: 'Tecla a', exact: true })).toBeDisabled();
  const route = page.locator('#lock-pattern');
  await expect(route.getByRole('button', { name:'1', exact:true })).toHaveAttribute('aria-pressed', 'false');
  await expect(route.locator('[data-thread-segments]')).toHaveAttribute('data-thread-segments','0');
  for (const n of ['1','5','9','7']) await press('pattern', n);
  await expect(route.locator('[data-thread-segments]')).toHaveAttribute('data-thread-segments','3');
  await expect(route.getByLabel('Entrada atual').locator('span')).toHaveText(['1', '5', '9', '7']);
  await press('pattern', 'Validar');
  await expect(route.getByRole('status')).toContainText('Cadeado aberto');
  for (const n of ['1', '1', '4']) await press('switches', n);
  const lights = page.locator('#lock-switches');
  await expect(lights.getByRole('button', { name: '4', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(lights.getByRole('button', { name: '1', exact: true })).toHaveAttribute('aria-pressed', 'false');
});
