import { hapticPatterns as cue } from '../../../engine/src/components/hardware/haptics';
import { expect, test } from '../fixtures';
import { pulses, recordHaptics } from '../haptics';

test('The opening note can be dismissed without a pulse or blocking the room', async ({ page, hasTouch }) => {
  await recordHaptics(page);
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.goto('/lab/sala/');
  const notice = page.getByRole('note', { name: 'Vibração do celular' });
  await expect(notice).toContainText('Não Perturbe');
  await expect(notice).toContainText('Silencioso por Vibrar');
  const close = notice.getByRole('button', { name: 'Fechar aviso de vibração' });
  await expect(close).toBeInViewport();
  await page.setViewportSize({ width: 640, height: 280 });
  await expect(page.locator('aside').filter({ has: notice })).toBeInViewport({ ratio: 1 });
  await expect(close).toBeInViewport({ ratio: 1 });
  if (hasTouch) await close.tap();
  else await close.press('Enter');
  await expect(notice).toHaveCount(0);
  await expect(page.getByText(/Toque em uma peça para examiná-la/)).toBeVisible();
  expect(await pulses(page)).toEqual([]);
  await page.getByRole('button', { name: 'Índice da sala' }).click();
  await expect(page.getByLabel('Vibração', { exact: true })).toHaveValue('short');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Índice da sala' })).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test('A saved opt-out silences the introduction even if session storage is blocked', async ({ page }) => {
  await recordHaptics(page);
  await page.addInitScript(() => {
    localStorage.setItem('are.haptics', 'off');
    Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Storage unavailable'); } });
  });
  await page.goto('/echo-station/');
  const setting = page.getByRole('combobox', { name: 'Vibração' });
  const notice = page.getByRole('note', { name: 'Vibração do celular' });
  await expect(setting).toHaveValue('off');
  await expect(notice).toHaveCount(0);
  expect(await pulses(page)).toEqual([]);
  await setting.selectOption('short');
  await expect(notice).toHaveCount(0);
});

test('Vibration duration follows the player across Lab, room and adventure, independently of sound', async ({ page }) => {
  test.setTimeout(120_000);
  await recordHaptics(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
    let strikes = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when) {
      strikes++;
      start.call(this, when);
    };
    Object.assign(window, { strikes: () => strikes });
  });
  await page.goto('/lab/keypad/');
  const setting = page.getByRole('combobox', { name: 'Vibração' });
  const notice = page.getByRole('note', { name:'Vibração do celular' });
  const key = (name: string) => page.getByRole('button', { name, exact:true });
  await expect(setting).toHaveValue('short');
  await expect(notice).toBeVisible();
  expect(await pulses(page)).toEqual([]);
  await key('1').click();
  expect(await pulses(page)).toEqual([cue.key]);
  await setting.selectOption('off');
  await expect(notice).toHaveCount(0);
  await key('9').click();
  await expect(page.getByLabel('Código digitado')).toHaveText('19');
  expect(await pulses(page)).toEqual([0]);
  expect(await page.evaluate(() => (window as Window & typeof globalThis & { strikes: () => number }).strikes())).toBeGreaterThanOrEqual(2);
  await page.goto('/lab/sala/');
  await key('Índice da sala').click();
  await expect(setting).toHaveValue('off');
  await setting.selectOption('long');
  expect(await pulses(page)).toEqual([[15,84,29]]);
  await page.goto('/echo-station/');
  await expect(setting).toHaveValue('long');
  await expect(notice).toHaveCount(0);
  await key('Continuar').click();
  await key('Concluir').click();
  expect(await pulses(page)).toEqual([10, [31,84,54]]);
  const knob = page.getByRole('slider', { name:'Frequência do rádio' });
  await knob.fill('62');
  await page.reload();
  await expect(knob).toHaveValue('62');
  await expect(setting).toHaveValue('long');
  expect(await pulses(page)).toEqual([]);
  await setting.selectOption('short');
  await knob.press('ArrowRight');
  expect(await pulses(page)).toEqual([cue.seat, cue.radio]);
  await expect(knob).toHaveValue('63');
});

test('The adding machine only pulses for accepted input, clearing and the actual lever result', async ({ page }) => {
  test.setTimeout(90_000);
  await recordHaptics(page);
  await page.goto('/lab/keypad/');
  const press = async (series: string[]) => {
    for (const key of series) await page.getByRole('button', { name:key, exact:true }).click();
  };
  const display = page.getByLabel('Código digitado');
  await press(['C','5','C','C']);
  expect(await pulses(page)).toEqual([cue.key, cue.clear]);
  await press(['1','1','2','3','4','OK']);
  await expect(display).toHaveText('----');
  expect(await pulses(page)).toEqual([cue.key, cue.key, cue.key, cue.key, cue.reject]);
  await press(['1','9','8','4','OK']);
  await expect(page.locator('article [data-status]')).toHaveAttribute('data-status','solved');
  expect(await pulses(page)).toEqual([cue.key, cue.key, cue.key, cue.key, cue.success]);
});

test('A detent on a rotor and the final alignment never vibrate on top of each other', async ({ page }) => {
  await recordHaptics(page);
  await page.goto('/lab/cipher/');
  for (const [rotor, steps] of [[1,-3],[2,3],[3,1]]) {
    const name = (steps < 0 ? 'Diminuir' : 'Aumentar') + ' rotor ' + rotor;
    const button = page.getByRole('button', { name });
    for (let i = 0; i < Math.abs(steps); i++) await button.press('Enter');
  }
  await expect(page.locator('article [data-status]')).toHaveAttribute('data-status','solved');
  expect(await pulses(page)).toEqual([...Array(6).fill(cue.rotor), cue.success]);
});

test('Inspection of an existing item and rereading an opened clue do not repeat completion', async ({ page }) => {
  test.setTimeout(90_000);
  await recordHaptics(page);
  await page.goto('/lab/inventory/');
  const pick = (name: RegExp) => page.getByRole('button', { name }).click();
  await pick(/Chave de latão/);
  await pick(/Rolo de filme/);
  await pick(/Planta dobrada/);
  await pick(/Chave de latão/);
  await pick(/Chave de latão/);
  expect(await pulses(page)).toEqual([cue.pin, cue.pin, cue.success, cue.lift]);
  await pick(/Examinar de perto/);
  const study = page.getByRole('slider', { name:'Girar objeto' });
  await study.press('ArrowRight');
  await study.press('Home');
  expect(await pulses(page)).toEqual([cue.lift, cue.seat]);
  await page.goto('/lab/reveal/');
  await pick(/Revelar pista/);
  await pick(/Ocultar pista/);
  await pick(/Mostrar pista/);
  expect(await pulses(page)).toEqual([cue.success, cue.paper, cue.paper]);
});

test('A missing vibration API leaves the puzzle and the other settings usable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'vibrate', { value: undefined }));
  await page.goto('/lab/dial/');
  await expect(page.getByRole('combobox', { name:'Vibração' })).toHaveCount(0);
  await expect(page.getByRole('note', { name:'Vibração do celular' })).toHaveCount(0);
  for (const digit of [7,3,1]) await page.getByRole('button', { name:'Girar para ' + digit }).click();
  await expect(page.getByRole('img', { name: /Cofre aberto/ })).toBeVisible();
  await page.getByRole('button', { name:'Resetar sessão' }).click();
  await expect(page.getByLabel('Combinação registrada')).toHaveText('···');
});
