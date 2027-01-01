import { expect, test } from '../fixtures';
import { touchPress } from '../helpers';

const keypadButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'C', 'OK'] as const;

test('the object alone accepts a full code without a separate keypad', async ({ page }) => {
  await page.goto('/lab/keypad/');
  const hardware = page.getByLabel('Painel de acesso 3D', { exact: true });
  await expect(hardware.locator('canvas')).toHaveAttribute('data-scene-ready', 'true');
  await page.waitForLoadState('networkidle');
  await expect(hardware.getByRole('button')).toHaveCount(12);
  await expect(page.getByRole('button', { name: '1', exact: true })).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Controles alternativos acessíveis' })).toHaveCount(0);
  for (const [index, digit] of ['1', '9', '8', '4', 'OK'].entries()) {
    const caption = hardware.getByText(digit, { exact: true });
    await caption.scrollIntoViewIfNeeded();
    const box = await caption.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    if (index < 4) await expect(page.getByLabel('Código digitado')).toHaveText(`${'1984'.slice(0, index + 1)}`);
  }
  await expect(page.locator('article [data-status="solved"]')).toBeVisible();
});

test('every numeric 3D key and clear key respond to touch at the visible caption', async ({ page }) => {
  await page.goto('/lab/keypad/');
  const hardware = page.getByLabel('Painel de acesso 3D', { exact: true });
  await expect(hardware.locator('canvas')).toHaveAttribute('data-scene-ready', 'true');
  await page.waitForLoadState('networkidle');
  const tapCaption = async (label: string) => {
    const caption = hardware.getByText(label, { exact: true });
    await caption.scrollIntoViewIfNeeded();
    const box = await caption.boundingBox();
    expect(box).not.toBeNull();
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
  };
  for (const digit of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']) {
    await tapCaption(digit);
    await expect(page.getByLabel('Código digitado')).toHaveText(`${digit}`);
    await tapCaption('C');
    await expect(page.getByLabel('Código digitado')).toHaveText('----');
  }
});

test('DOM buttons expose 44px hit targets at center and all four edges', async ({ page }) => {
  await page.goto('/lab/keypad/');
  await expect(page.getByRole('heading', { name: 'Keypad' })).toBeVisible();

  for (const label of keypadButtons) {
    const button = page.getByRole('button', { name: label, exact: true });
    await expect(button).toBeVisible();
    const result = await button.evaluate((element) => {
      element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
      const rect = element.getBoundingClientRect();
      const inset = 3;
      const points = [
        [rect.left + rect.width / 2, rect.top + rect.height / 2],
        [rect.left + rect.width / 2, rect.top + inset],
        [rect.left + rect.width / 2, rect.bottom - inset],
        [rect.left + inset, rect.top + rect.height / 2],
        [rect.right - inset, rect.top + rect.height / 2],
      ];
      return {
        width: rect.width,
        height: rect.height,
        hits: points.map(([x, y]) => {
          const hit = document.elementFromPoint(x, y);
          return hit === element || (hit != null && element.contains(hit));
        }),
      };
    });
    expect(result.width).toBeGreaterThanOrEqual(44);
    expect(result.height).toBeGreaterThanOrEqual(44);
    expect(result.hits).toEqual([true, true, true, true, true]);
  }
});

test('touch taps use the same visual button target', async ({ page }) => {
  await page.goto('/lab/keypad/');
  const one = page.getByRole('button', { name: '1', exact: true });
  await touchPress(page, one);
  await expect(page.getByLabel('Código digitado')).toHaveText('1');
});

test('switching input mode replaces the instrument and preserves the partial code', async ({ page }) => {
  await page.goto('/lab/keypad/');
  const output = page.getByLabel('Código digitado');
  const keypad = page.getByLabel('Painel de acesso 3D', { exact: true });
  await keypad.getByRole('button', { name: '1', exact: true }).press('Space');
  await expect(output).toHaveText('1');
  const shortcut = page.getByRole('button', { name: 'Usar controles alternativos acessíveis' });
  await shortcut.focus();
  await expect(shortcut).toBeFocused();
  await shortcut.press('Enter');
  await expect(page.locator('canvas')).toHaveCount(0);
  const alternative = page.getByRole('region', { name: 'Controles alternativos acessíveis' });
  await expect(alternative.getByRole('button')).toHaveCount(12);
  await expect(output).toHaveText('1');
  await alternative.getByRole('button', { name: '9', exact: true }).press('Space');
  await page.getByRole('button', { name: 'Voltar ao objeto' }).press('Enter');
  await expect(alternative).toHaveCount(0);
  await expect(keypad.getByRole('button')).toHaveCount(12);
  await expect(output).toHaveText('19');
});
