import { hapticPatterns as cue } from '../../engine/src/components/hardware/haptics';
import { expect, test } from './fixtures';
import { pulses, recordHaptics } from './haptics';

test('Dragging from an instrument turns the room without starting that puzzle', async ({ page }) => {
  await page.goto('/lab/sala/');
  const stage = page.getByRole('group', { name:'Bancada em três dimensões' });
  const canvas = stage.locator('canvas');
  await expect(canvas).toHaveAttribute('data-scene-ready','true');
  const start = await stage.locator('[data-exhibit="keypad"]').boundingBox();
  const x = start!.x + start!.width/2, y = start!.y + start!.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-125,y,{steps:3});
  await page.mouse.up();
  await expect(page.getByRole('heading',{name:'Oficina elétrica'})).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await stage.locator('[data-exhibit="musical"]').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Piano de salão');
});

test('The pop-up room turns, focuses real objects and preserves each combination on return', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/are/lab/sala/');
  const stage = page.getByRole('group', { name:'Bancada em três dimensões' });
  const canvas = stage.locator('canvas');
  await expect(canvas).toHaveAttribute('data-scene-ready','true');
  await expect(canvas).toHaveAttribute('data-wall','0');
  const safe = stage.getByRole('button', { name:'Seletor de cofre' });
  await safe.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Seletor de cofre');
  await dialog.getByRole('button', {name:'Girar para 7'}).click();
  await page.keyboard.press('Escape');
  await expect(safe).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(canvas).toHaveAttribute('data-wall','1');
  await expect(page.getByRole('heading', {name:'Oficina elétrica'})).toBeVisible();
  await page.getByRole('button',{name:'Lado anterior'}).click();
  await expect(canvas).toHaveAttribute('data-wall','0');
  await safe.click();
  await expect(dialog.getByLabel('Combinação registrada')).toHaveText('7··');
  await dialog.getByRole('button', {name:'Girar para 3'}).click();
  await dialog.getByRole('button', {name:'Girar para 1'}).click();
  await expect(dialog.getByRole('img', {name:/Cofre aberto/})).toBeVisible();
  await dialog.getByRole('button', {name:'Voltar à sala'}).click();
  await expect(safe).toHaveAttribute('aria-description','Resolvido');
  await expect(page.locator('dialog canvas:visible')).toHaveCount(0);
});

test('Inspecting evidence and stamping the report keep the other tests intact', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', {value:undefined}));
  await page.goto('/lab/sala/');
  const stage = page.getByRole('group', {name:'Bancada em três dimensões'});
  const close = page.getByRole('button', {name:'Voltar à sala'});
  const previous = page.getByRole('button', {name:'Lado anterior'});
  await stage.locator('[data-exhibit="keypad"]').click();
  await expect(page.getByRole('dialog',{name:'Calculadora mecânica'})).toBeVisible();
  await page.keyboard.type('19');
  await expect(page.getByLabel('Código digitado')).toHaveText('19');
  await close.click();
  await previous.click();
  await previous.click();
  await stage.locator('[data-exhibit="inventory"]').click();
  const tray=page.getByRole('region', {name:'Inventário'});
  for (const label of ['Chave de latão','Planta dobrada','Rolo de filme']) {
    await tray.getByRole('button',{name:new RegExp(label)}).click();
  }
  const examine=tray.getByRole('button',{name:'Examinar de perto'});
  await examine.click();
  const study=page.getByRole('dialog',{name:'Rolo de filme'});
  const model=study.getByRole('slider');
  await model.press('ArrowRight');
  await expect(model).not.toHaveAttribute('aria-valuenow','0');
  await page.keyboard.press('Escape');
  await expect(examine).toBeFocused();
  await close.click();
  await page.getByRole('button',{name:'Próximo lado'}).click();
  await stage.locator('[data-exhibit="feedback"]').click();
  await page.getByRole('button',{name:'Carimbar boletim'}).click();
  await expect(page.getByText('1 de 11 testes concluídos')).toBeVisible();
  await close.click();
  await page.getByRole('button',{name:'Próximo lado'}).click();
  await stage.locator('[data-exhibit="keypad"]').click();
  await expect(page.getByLabel('Código digitado')).toHaveText('19');
});

test('All 24 instruments are reachable from the book without WebGL, including in the overhead view', async ({ page }) => {
  await recordHaptics(page);
  test.setTimeout(150_000);
  await page.setViewportSize({width:320,height:568});
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', {value:undefined}));
  await page.goto('/lab/sala/');
  const stage = page.getByRole('group', {name:'Bancada em três dimensões'});
  const dialog = page.getByRole('dialog');
  await expect(stage.locator('canvas[data-renderer="software"]')).toHaveAttribute('data-scene-ready','true');
  const names = new Set<string>();
  for (const count of [6,5,6,7]) {
    const targets = stage.getByRole('button');
    await expect(targets).toHaveCount(count);
    for (let mode=0; mode<2; mode++) {
      const missed = await targets.evaluateAll(elements=>elements.filter(button=>{
        const rect=button.getBoundingClientRect();
        return rect.width<44 || rect.height<44 ||
          document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)?.closest('button')!==button;
      }).map(el=>el.getAttribute('aria-label')));
      expect(missed).toEqual([]);
      await page.getByRole('button',{name:'Vista de cima'}).click();
    }
    for (const piece of await targets.all()) {
      const id = (await piece.getAttribute('data-exhibit'))!;
      const name = (await piece.getAttribute('aria-label'))!;
      names.add(id);
      await piece.click();
      await expect(dialog).toHaveAccessibleName(name);
      await expect(dialog.locator('canvas:visible').first()).toHaveAttribute('data-scene-ready','true');
      await expect(dialog.locator('img')).toHaveCount(0);
      expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth),id).toBeLessThanOrEqual(0);
      await dialog.getByRole('button',{name:'Voltar à sala'}).click();
      await expect(dialog).toHaveCount(0);
    }
    // Opening and closing a stored object must never replay a puzzle gesture.
    expect(await pulses(page)).toEqual([]);
    await page.getByRole('button',{name:'Próximo lado'}).click();
    expect(await pulses(page)).toEqual([cue.paper]);
  }
  expect(names.size).toBe(24);
  expect(names.has('direction')).toBe(false);
  await expect(page.getByRole('heading',{name:'Mesa da operadora'})).toBeVisible();
  await page.getByRole('button',{name:'Índice da sala'}).click();
  await expect(dialog.locator('section button')).toHaveCount(24);
  await dialog.getByRole('button',{name:'Máquina de escrever'}).click();
  await expect(dialog.getByRole('textbox',{name:'Senha',exact:true})).toBeVisible();
});

test('The software book leaves the index, view switch and page buttons usable on short screens', async ({ page, hasTouch }) => {
  await page.setViewportSize({width:728,height:696});
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', {value:undefined}));
  await page.goto('/lab/sala/');
  const stage = page.getByRole('group', {name:'Bancada em três dimensões'});
  const canvas = stage.locator('canvas[data-renderer="software"][data-scene-ready]');
  await canvas.waitFor();
  // The canvas itself is square. Check that its painted rows fit the wide
  // viewport so clipping its transparent margins cannot hide the clock or cover.
  const fits = () => canvas.evaluate((el: HTMLCanvasElement) => {
    const region = el.closest('[role="group"]')!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const pixels = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data;
    let first = 3, last = pixels.length - 1;
    while (first < last && !pixels[first]) first += 4;
    while (last > first && !pixels[last]) last -= 4;
    const row = (index: number) => Math.floor(index / (4 * el.width));
    const scale = box.height / el.height;
    return first < last && box.top + row(first) * scale > region.top &&
      box.top + (row(last) + 1) * scale < region.bottom;
  });
  await expect.poll(fits).toBe(true);
  const press = (name: string) => {
    const button = page.getByRole('button',{name});
    return hasTouch ? button.tap() : button.click();
  };
  await press('Índice da sala');
  await press('Trocar tema');
  await press('Fechar índice');
  await press('Vista de cima');
  await expect(page.getByRole('button',{name:'Vista de cima'})).toHaveAttribute('aria-pressed','true');
  await expect.poll(fits).toBe(true);
  await press('Próximo lado');
  await expect(page.getByRole('heading',{name:'Oficina elétrica'})).toBeVisible();
  await page.setViewportSize({width:1280,height:800});
  await press('Lado anterior');
  await expect(page.getByRole('heading',{name:'Mesa da operadora'})).toBeVisible();
  await page.setViewportSize({width:568,height:320});
  await press('Vista de cima');
  await expect.poll(fits).toBe(true);
  const note = page.locator('aside p');
  await expect(note).toBeVisible();
  const portrait = await page.locator('aside canvas').boundingBox();
  const text = await note.boundingBox();
  expect(portrait!.x + portrait!.width).toBeLessThan(text!.x);
  expect(await note.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});
