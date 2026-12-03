import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { boxPoint } from '../helpers';

test.use({ hasTouch: true });

async function tap(_page: Page, locator: Locator) {
  await locator.click();
}

function mechanismStatus(page: Page, status: string) {
  return page.locator(`article [data-status="${status}"]`).first();
}

async function resetSession(page: Page) {
  await tap(page, page.getByRole('button', { name: 'Resetar sessão' }));
}

test('CodeLock: keypad error, solution, login multi-field, disabled and reset', async ({ page }) => {
  await page.goto('/lab/code/');
  const key = (label: string) => page.getByRole('button', { name: label, exact: true });
  await expect(mechanismStatus(page, 'pending')).toBeVisible();
  await expect(page.getByText(/entrada=----/)).toBeVisible();

  for (const digit of ['0', '0', '0', '0']) await tap(page, key(digit));
  await tap(page, key('OK'));
  await expect(mechanismStatus(page, 'error')).toBeVisible();

  await tap(page, key('C'));
  for (const digit of ['1', '9', '8', '4']) await tap(page, key(digit));
  await tap(page, key('OK'));
  await expect(page.getByText('Código confirmado. Acesso liberado.')).toBeVisible();
  await expect(key('1')).toBeDisabled();
  await expect(mechanismStatus(page, 'active')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Senha textual/ }));
  await page.getByLabel('Palavra-chave').fill('  ATLAS ');
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(page.getByText('Código confirmado. Acesso liberado.')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Terminal de login/ }));
  await page.getByLabel('Identificador').fill('professor');
  await page.getByLabel('Senha').fill('escape');
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();

  await resetSession(page);
  await expect(mechanismStatus(page, 'pending')).toBeVisible();
  await tap(page, page.getByRole('button', { name: /Keypad/ }));
  await expect(key('1')).toBeEnabled();
  await expect(page.getByText(/entrada=----/)).toBeVisible();
});

test('SequenceLock: symbols error recovery and compass deviceorientationabsolute', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      value: class SyntheticDeviceOrientationEvent extends Event {},
    });
  });

  await page.goto('/lab/sequence/');
  for (const name of ['Triângulo', 'Quadrado', 'Círculo', 'Estrela']) {
    await tap(page, page.getByRole('button', { name }));
  }
  await expect(mechanismStatus(page, 'error')).toBeVisible();
  await tap(page, page.getByRole('button', { name: 'Limpar' }));
  for (const name of ['Quadrado', 'Losango', 'Triângulo', 'Estrela']) {
    await tap(page, page.getByRole('button', { name }));
  }
  await expect(page.getByText('Sequência correta confirmada.')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Bússola magnética/ }));
  await expect(page.getByRole('note')).toContainText(/Standby:/);
  for (const heading of [0, 45, 90, 135]) {
    await page.evaluate((magneticHeading) => {
      const event = new Event('deviceorientationabsolute');
      Object.defineProperties(event, {
        alpha: { value: (360 - magneticHeading) % 360 },
        absolute: { value: true },
      });
      window.dispatchEvent(event);
    }, heading);
    await page.waitForTimeout(120);
  }

  await expect(page.getByText('Sequência correta confirmada.')).toBeVisible({ timeout: 2000 });
});

test('ToggleLock: directional switches and unordered 4x4 matrix solve in any order', async ({ page }) => {
  await page.goto('/lab/toggle/');
  const dirSwitch = (name: string) => page.getByRole('button', { name: new RegExp(`^${name}:`) });

  await tap(page, dirSwitch('SUL'));
  await tap(page, dirSwitch('NORTE'));
  await expect(page.getByText('Combinação correta confirmada.')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Matriz de interruptores/ }));
  const cell = (n: number) => page.getByRole('button', { name: new RegExp(`^Interruptor ${n}:`) });
  for (const n of [16, 13, 11, 6, 4, 1]) {
    await tap(page, cell(n));
  }
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();

  await resetSession(page);
  await expect(mechanismStatus(page, 'pending')).toBeVisible();
});

test('DialLock: safe wrap seam, linear tuner clamp without wrap, and cipher rotors', async ({ page }) => {
  await page.goto('/lab/dial/');
  const output = page.locator('article output').first();
  await expect(output).toHaveText('02');

  for (let step = 0; step < 3; step += 1) await tap(page, page.getByRole('button', { name: 'Diminuir dial' }));
  await expect(output).toHaveText('09'); // wrapped across 0 -> 9
  for (let step = 0; step < 2; step += 1) await tap(page, page.getByRole('button', { name: 'Diminuir dial' }));
  await expect(output).toHaveText('07');
  await expect(page.getByText('Alinhamento confirmado.')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Sintonizador de sinal/ }));
  const slider = page.getByRole('slider', { name: 'Frequência' });
  const increase = page.getByRole('button', { name: 'Aumentar frequência' });
  await slider.fill('99');
  await tap(page, increase);
  await expect(slider).toHaveValue('99'); // clamped, never wraps to 0

  const center = await boxPoint(slider, 'center');
  await page.touchscreen.tap(center.x + 8, center.y);
  await slider.fill('73');
  await expect(page.getByText('Alinhamento confirmado.')).toBeVisible();
  await expect(slider).toBeDisabled();

  await tap(page, page.getByRole('button', { name: /Decodificador de cilindros/ }));
  for (let step = 0; step < 3; step += 1) await tap(page, page.getByRole('button', { name: 'Diminuir rotor 1' }));
  for (let step = 0; step < 3; step += 1) await tap(page, page.getByRole('button', { name: 'Aumentar rotor 2' }));
  await tap(page, page.getByRole('button', { name: 'Aumentar rotor 3' }));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();

  await resetSession(page);
  await expect(mechanismStatus(page, 'pending')).toBeVisible();
});

test('TargetLock: virtual map distance error, center solve, and GPS standby simulation', async ({ page }) => {
  await page.goto('/lab/target/');
  const mapButton = page.getByRole('button', { name: 'Selecionar ponto no mapa virtual' });
  const box = await mapButton.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + 4, box!.y + 4);
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(page.getByText(/Fora do alvo: distância \d+ m/)).toBeVisible();

  await tap(page, page.getByRole('button', { name: 'Selecionar alvo de teste' }));
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();

  await tap(page, page.getByRole('button', { name: /Geolocalização real/ }));
  await expect(page.getByRole('note')).toContainText(/Standby:/);
  await tap(page, page.getByRole('button', { name: 'Simular posição de teste' }));
  await tap(page, page.getByRole('button', { name: 'Validar' }));
  await expect(page.getByText('Localização confirmada dentro da tolerância.')).toBeVisible();
});
