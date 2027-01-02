import { hapticPatterns as cue } from '../../../engine/src/components/hardware/haptics';
import { expect, test } from '../fixtures';
import { pulses, recordHaptics } from '../haptics';
import { boxPoint } from '../helpers';

test('A cable gives one knock at the obstruction and only seats in a free socket', async ({ page, hasTouch }) => {
  await recordHaptics(page, hasTouch);
  await page.goto('/lab/switches/');
  const board = page.getByRole('region', { name:'Central telefônica' });
  const socket = (n: number) => board.locator('[data-socket="' + n + '"]');
  await board.locator('canvas[data-scene-ready]').waitFor();
  await board.evaluate(el => el.scrollIntoView({ block:'center', behavior:'instant' }));
  expect(await pulses(page)).toEqual([]);
  for (const n of [2, 10, 6]) {
    if (hasTouch) await socket(n).tap();
    else await socket(n).click();
  }
  expect(await pulses(page)).toEqual([cue.blocked, cue.lift, cue.seat]);

  // Jump straight into the red cable, keep pushing, then let go.
  const from = await boxPoint(socket(3), 'center');
  const to = await boxPoint(socket(10), 'center');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y);
  await expect(board.getByText('Fio vermelho bloqueia')).toBeVisible();
  expect(await pulses(page)).toEqual([cue.blocked]);
  await page.mouse.move(to.x + 3, to.y, { steps:3 });
  await page.mouse.up();
  expect(await pulses(page)).toEqual([]);
  for (const n of [3, 7, 1, 3, 5, 10]) await socket(n).press('Space');
  expect(await pulses(page)).toEqual([cue.lift, cue.seat, cue.lift, cue.seat, cue.lift, cue.success]);
});

test('A moving seal lifts once, leaves no impression on Escape, then presses into the wax', async ({ page }) => {
  await recordHaptics(page);
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.addInitScript(() => Object.defineProperty(window,'WebGL2RenderingContext',{ value:undefined }));
  await page.goto('/lab/sequence/');
  const board = page.getByLabel('Carimbos de madeira', { exact:true });
  await board.locator('canvas[data-scene-ready]').waitFor();
  await board.evaluate(el => el.scrollIntoView({ block:'center', behavior:'instant' }));
  const stamp = (symbol: string) => board.getByRole('button', { name:new RegExp('Símbolo ' + symbol) });
  const from = await boxPoint(stamp('◼'), 'center');
  const paper = (await board.boundingBox())!;
  for (const cancel of [true, false]) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(paper.x + .22 * paper.width, paper.y + .18 * paper.height, { steps:5 });
    expect(await pulses(page)).toEqual([cue.lift]);
    if (cancel) await page.keyboard.press('Escape');
    await page.mouse.up();
    expect(await pulses(page)).toEqual(cancel ? [] : [cue.stamp]);
  }
  for (const symbol of ['◼','◇','△','✦']) await stamp(symbol).press('Enter');
  // The used square is inert and the last impression gets a single success pulse.
  expect(await pulses(page)).toEqual([cue.stamp, cue.stamp, cue.success]);
});

test('The distributor only clicks on a committed throw, with different cues for opening and closing', async ({ page }) => {
  await recordHaptics(page);
  await page.goto('/lab/levers/');
  await page.getByLabel('Distribuidor de energia 3D', { exact:true }).locator('canvas[data-scene-ready]').waitFor();
  const lever = (name: string) => page.getByRole('button', { name:new RegExp('Alavanca ' + name + ':') });
  const grip = await boxPoint(lever('N'), 'center');
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  await page.mouse.move(grip.x, grip.y - 42, { steps:3 });
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.up();
  expect(await pulses(page)).toEqual([]);
  await page.mouse.down();
  await page.mouse.move(grip.x, grip.y - 42, { steps:3 });
  await page.mouse.up();
  expect(await pulses(page)).toEqual([cue.lever]);
  for (const name of ['N', 'N', 'S']) await lever(name).press('Space');
  expect(await pulses(page)).toEqual([cue.release, cue.lever, cue.success]);
});
