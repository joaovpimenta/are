import { expect, test } from './fixtures';
import { LOCK_PRESETS } from '../../lab/src/routes/lockPresets';

test('Every lock can be opened without a canvas or a device permission at 320px', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
    Object.defineProperty(window, 'AudioContext', { value: undefined });
  });
  await page.goto('/are/lab/locks/');
  for (const { definition } of LOCK_PRESETS) {
    const section = page.locator('#lock-' + definition.id);
    await expect(section.locator('canvas')).toHaveCount(0);
    if (definition.kind === 'musical') {
      await expect(section.getByRole('group', { name: 'Teclas do piano' }).getByRole('button')).toHaveCount(12);
    } else {
      await expect(section.locator('[data-three-lock] img')).toBeVisible();
      await expect(section.getByRole('button', { name: 'Validar' })).toHaveCount(definition.kind === 'compass' ? 0 : 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    if (definition.kind === 'numeric') {
      await section.getByLabel('Código numérico').fill('0000');
      await section.getByRole('button', { name: 'Validar' }).click();
      await expect(section.getByRole('status')).toContainText('incorreta');
      await section.getByLabel('Código numérico').fill('1234');
    } else if (definition.kind === 'login') {
      await section.getByLabel('Identificador').fill('professor');
      await section.getByLabel('Senha', { exact: true }).fill('escape');
    } else if (definition.kind === 'password') {
      await section.getByLabel('Senha', { exact: true }).fill('atlas');
    } else if (definition.kind === 'virtual-geolocation') {
      await section.getByRole('button', { name: 'Selecionar ponto no mapa virtual' }).press('Enter');
    } else if (definition.location) {
      await section.getByRole('button', { name: /de teste/ }).click();
    } else if (Array.isArray(definition.solution)) {
      for (const item of definition.solution) {
        const name = definition.kind === 'musical' ? 'Tocar ' + item : item;
        await section.getByRole('button', { name, exact: true }).press('Space');
      }
    }
    if (definition.kind === 'musical') {
      await expect(section.getByRole('status')).toContainText('Cadeado aberto');
      await expect(section.getByRole('button', { name: 'Tocar Dó4' })).toBeDisabled();
      await expect(section.getByRole('button', { name: 'Validar' })).toHaveCount(0);
      continue;
    }
    const validate = section.getByRole('button', { name: 'Validar' });
    if (definition.kind !== 'compass') await validate.click();
    await expect(section.getByRole('status')).toContainText('Cadeado aberto');
    if (definition.kind !== 'compass') await expect(validate).toBeDisabled();
  }
  await expect(page.locator('article > header [data-status]')).toHaveAttribute('data-status', 'solved');
});

test('The evidence tray, transmission and marks remain operable with the keyboard', async ({ page }) => {
  await page.goto('/lab/inventory/');
  const tray = page.getByRole('region', { name: 'Inventário' });
  for (const label of ['Chave de latão', 'Rolo de filme', 'Planta dobrada']) {
    const button = tray.getByRole('button', { name: new RegExp(label) });
    await button.press('Enter');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const examine = tray.getByRole('button', { name: 'Examinar de perto' });
    await examine.press('Enter');
    await expect(page.getByRole('dialog', { name: label })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(examine).toBeFocused();
  }
  await expect(tray).toContainText('3/3 encontrados');
  await page.getByRole('link', { name: 'Dialogue' }).click();
  await page.getByRole('button', { name: 'Continuar' }).press('Enter');
  await page.getByRole('button', { name: 'Concluir' }).press('Enter');
  await expect(page.getByText('Conversa concluída.')).toBeVisible();
  await page.getByRole('link', { name: 'Sequence' }).click();
  for (const symbol of ['◼', '◇', '△', '✦']) {
    await page.getByRole('button', { name: new RegExp('Símbolo ' + symbol) }).press('Space');
  }
  await expect(page.getByText('Sequência correta.')).toBeVisible();
  await page.getByRole('link', { name: 'Switch bank' }).click();
  for (const name of [/NORTE:/, /SUL:/]) await page.getByRole('button', { name }).press('Space');
  await expect(page.getByText('Combinação correta.')).toBeVisible();
  await page.getByRole('link', { name: 'Reveal' }).click();
  await page.getByRole('button', { name: 'Revelar pista' }).press('Enter');
  await expect(page.getByText(/FREQUÊNCIA 73/)).toBeVisible();
  await page.getByRole('button', { name: 'Ocultar pista' }).press('Enter');
  await expect(page.getByText(/FREQUÊNCIA 73/)).toHaveCount(0);
});
