import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { boxPoint } from '../helpers';

async function tap(_page: Page, locator: Locator) {
  await locator.click();
}

function mechanismStatus(page: Page, status: string) {
  return page.locator(`article [data-status="${status}"]`).first();
}

async function resetSession(page: Page) {
  await tap(page, page.getByRole('button', { name: 'Resetar sessão' }));
}

test('Keypad: initial, invalid, repeated input, resolution, disabled and reset', async ({ page }) => {
  await page.clock.install();
  await page.goto('/lab/keypad/');
  const key = (label: string) => page.getByRole('button', { name: label, exact: true });
  await expect(mechanismStatus(page, 'idle')).toBeVisible();
  await expect(page.getByLabel('Código digitado')).toHaveText('----');

  for (const digit of ['0', '0', '0', '0']) await tap(page, key(digit));
  await expect(page.getByLabel('Código digitado')).toHaveText('0000');
  // The keypad clears a rejected attempt after 900 ms. A software WebGL frame
  // can take longer than that, so observe both states on the browser clock.
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 10_000));
  await tap(page, key('OK'));
  await expect(mechanismStatus(page, 'error')).toBeVisible();
  await page.clock.fastForward(900);
  await expect(mechanismStatus(page, 'idle')).toBeVisible();
  await expect(page.getByLabel('Código digitado')).toHaveText('----');
  await page.clock.resume();

  await tap(page, key('1'));
  await tap(page, key('1'));
  await expect(page.getByLabel('Código digitado')).toHaveText('11');
  await tap(page, key('C'));
  for (const digit of ['1', '9', '8', '4']) await tap(page, key(digit));
  await tap(page, key('OK'));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();
  for (const label of ['1', '9', '8', '4', 'C', 'OK']) await expect(key(label)).toBeDisabled();

  await resetSession(page);
  await expect(mechanismStatus(page, 'idle')).toBeVisible();
  await expect(key('1')).toBeEnabled();
  await expect(page.getByLabel('Código digitado')).toHaveText('----');
});

test('Dial: initial, invalid step, full solution, disabled and reset', async ({ page }) => {
  await page.goto('/lab/dial/');
  const ring = page.getByRole('group', { name: 'Segredo do cofre' });
  const digit = (n: number) => ring.getByRole('button', { name: 'Girar para ' + n });
  await expect(ring.getByRole('button')).toHaveCount(10);
  const output = page.locator('article output').first();
  await expect(output).toHaveText('02');

  await tap(page, digit(3));
  await expect(output).toHaveText('03');
  await expect(mechanismStatus(page, 'active')).toBeVisible();
  await tap(page, digit(4));
  await tap(page, digit(5));
  await expect(mechanismStatus(page, 'error')).toBeVisible();
  await expect(ring.getByLabel('Combinação registrada')).toHaveText('345');
  await tap(page, digit(7));
  await expect(ring.getByLabel('Combinação registrada')).toHaveText('7··');
  await expect(mechanismStatus(page, 'active')).toBeVisible();
  await tap(page, digit(3));
  await tap(page, digit(1));
  await expect(output).toHaveText('01');
  await expect(mechanismStatus(page, 'solved')).toBeVisible();
  await expect(ring.getByRole('button')).toHaveCount(0);
  await expect(ring.getByRole('img', { name: /Cofre aberto/ })).toBeVisible();

  await resetSession(page);
  await expect(output).toHaveText('02');
  await expect(digit(3)).toBeEnabled();
});

test('Signal Tuner: pointer input changes value, keyboard completes solution, disabled and reset', async ({ page }) => {
  await page.goto('/lab/tuner/');
  const slider = page.getByRole('slider', { name: 'Frequência' });
  await expect(page.getByRole('button', { name: /frequência/ })).toHaveCount(0);
  await expect(slider).toHaveValue('41');

  const center = await boxPoint(slider, 'center');
  await page.touchscreen.tap(center.x + 28, center.y);
  await expect.poll(async () => Number(await slider.inputValue())).not.toBe(41);
  await expect(mechanismStatus(page, 'active')).toBeVisible();

  await slider.focus();
  const current = Number(await slider.inputValue());
  const direction = current <= 73 ? 'ArrowRight' : 'ArrowLeft';
  for (let step = 0; step < Math.abs(73 - current); step += 1) await page.keyboard.press(direction);
  await expect(slider).toHaveValue('73');
  await expect(mechanismStatus(page, 'solved')).toBeVisible();
  await expect(slider).toBeDisabled();


  await resetSession(page);
  await expect(slider).toHaveValue('41');
  await expect(slider).toBeEnabled();
});

test('Lever Console: invalid routing, solution, disabled and reset', async ({ page }) => {
  await page.goto('/lab/levers/');
  const lever = (name: string) => page.getByRole('button', { name: new RegExp(`Alavanca ${name}:`) });
  for (const name of ['N', 'E', 'S', 'W']) await expect(lever(name)).toHaveAttribute('aria-pressed', 'false');

  await tap(page, lever('E'));
  await expect(lever('E')).toHaveAttribute('aria-pressed', 'true');
  await expect(mechanismStatus(page, 'active')).toBeVisible();
  await tap(page, lever('E'));
  await tap(page, lever('N'));
  await tap(page, lever('S'));
  await expect(mechanismStatus(page, 'solved')).toBeVisible();
  for (const name of ['N', 'E', 'S', 'W']) await expect(lever(name)).toBeDisabled();

  await resetSession(page);
  for (const name of ['N', 'E', 'S', 'W']) {
    await expect(lever(name)).toBeEnabled();
    await expect(lever(name)).toHaveAttribute('aria-pressed', 'false');
  }
});

test('Cipher Rotor: invalid step, complete solution, disabled, navigation return and reset', async ({ page }) => {
  await page.goto('/lab/cipher/');
  const plus = (rotor: number) => page.getByRole('button', { name: `Aumentar rotor ${rotor}` });
  const minus = (rotor: number) => page.getByRole('button', { name: `Diminuir rotor ${rotor}` });
  const rotor = (index: number) => page.getByRole('status', { name: `Rotor ${index}`, exact: true });
  await expect(rotor(1)).toHaveText('0');

  await tap(page, plus(1));
  await expect(rotor(1)).toHaveText('1');
  await expect(mechanismStatus(page, 'active')).toBeVisible();
  for (let step = 0; step < 6; step += 1) await tap(page, plus(1));
  for (let step = 0; step < 3; step += 1) await tap(page, plus(2));
  await tap(page, plus(3));
  await expect(page.locator('article output')).toHaveText(['7', '3', '1']);
  await expect(mechanismStatus(page, 'solved')).toBeVisible();
  for (const index of [1, 2, 3]) {
    await expect(plus(index)).toBeDisabled();
    await expect(minus(index)).toBeDisabled();
  }

  await page.getByRole('link', { name: /Dial/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Dial' })).toBeVisible();
  await page.getByRole('link', { name: /Cipher rotor/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Cipher rotor' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Cipher rotor/ }).first()).toHaveAttribute('data-status', 'solved');

  await resetSession(page);
  await expect(rotor(1)).toHaveText('0');
  await expect(plus(1)).toBeEnabled();
});

test('Compass lock: device orientation registers eight-way headings without clicking direction controls', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      value: class SyntheticDeviceOrientationEvent extends Event {},
    });
  });

  await page.goto('/lab/locks/');
  const section = page.locator('#lock-compass');
  await section.scrollIntoViewIfNeeded();
  const console = section.getByRole('group', { name: 'Bússola · console operacional' });
  await expect(console.locator('canvas')).toHaveCount(1);
  await expect(console.getByLabel('Entrada atual')).toContainText('Nenhuma posição selecionada.');

  for (const heading of [0, 45, 90, 135]) {
    await page.evaluate((magneticHeading) => {
      const event = new Event('deviceorientationabsolute');
      Object.defineProperties(event, {
        alpha: { value: (360 - magneticHeading) % 360 },
        absolute: { value: true },
      });
      window.dispatchEvent(event);
    }, heading);
    await page.waitForTimeout(720);
  }

  const current = console.getByLabel('Entrada atual');
  await expect(current).toContainText('N');
  await expect(current).toContainText('NE');
  await expect(current).toContainText('E');
  await expect(current).toContainText('SE');
  await expect(console.getByRole('status')).toHaveText('Cadeado aberto. Solução confirmada.');
});
