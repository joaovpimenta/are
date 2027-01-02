import { expect, test } from '../fixtures';

test('The piano sounds once per strike and checks the phrase without another panel', async ({ page, browserName }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('[data-three-lock]:not([data-three-lock="musical"]) { display: none !important }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    const pulses: VibratePattern[] = [];
    const pitches: number[] = [];
    const contexts = new Set<BaseAudioContext>();
    let peak = 0;
    Object.defineProperty(navigator, 'vibrate', { value: (pattern: VibratePattern) => { pulses.push(pattern); return true; } });
    // Inspect the actual audio graph, including the signal downstream of the mixer.
    const create = AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor = function () {
      const mixer = create.call(this);
      contexts.add(this);
      const analyser = this.createAnalyser();
      mixer.connect(analyser);
      const wave = new Float32Array(analyser.fftSize);
      const sample = () => {
        analyser.getFloatTimeDomainData(wave);
        peak = Math.max(peak, ...wave);
        if (peak === 0 && this.state !== 'closed') requestAnimationFrame(sample);
      };
      sample();
      return mixer;
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      pitches.push(this.frequency.value);
      return start.call(this, when);
    };
    Object.assign(window, { pianoProbe: () => ({ pulses, pitches, contexts: contexts.size, peak }) });
  });

  await page.goto('/are/lab/locks/');
  const instrument = page.locator('#lock-musical');
  await instrument.scrollIntoViewIfNeeded();
  const keys = instrument.getByRole('group', { name: 'Teclas do piano' });
  await expect(keys.getByRole('button')).toHaveCount(12);
  await expect(instrument.getByText('Controles alternativos acessíveis')).toHaveCount(0);
  const probe = () => page.evaluate(() => (window as Window & typeof globalThis & {
    pianoProbe: () => { pulses: VibratePattern[]; pitches: number[]; contexts: number; peak: number };
  }).pianoProbe());
  const strike = async (name: string) => {
    const key = keys.getByRole('button', { name: 'Tocar ' + name, exact: true });
    if (process.env.ARE_HAS_TOUCH === '1') await key.tap();
    else await key.click();
  };
  await strike('Dó♯4');
  await expect(instrument.getByRole('status')).toHaveText('Dó♯4');
  if (browserName === 'chromium') await expect.poll(async () => (await probe()).peak).toBeGreaterThan(0.001);
  expect((await probe()).pitches[0]).toBeCloseTo(277.18, 1);
  await instrument.getByRole('button', { name: 'Apagar a partitura' }).click();
  for (const name of ['Si4', 'Lá4', 'Sol4', 'Ré4']) await strike(name);
  await expect(instrument.getByRole('status')).toContainText('não confere');
  for (const name of ['Dó4', 'Mi4', 'Sol4', 'Dó4']) await strike(name);
  await expect(instrument.getByRole('status')).toContainText('Cadeado aberto');
  const audio = await probe();
  expect(audio.contexts).toBe(1);
  // Nine strikes and one explicit erasure. The last hammer carries the
  // verdict itself, so a second vibration cannot cut the first one short.
  expect(audio.pulses).toHaveLength(10);
  const [note, erase] = audio.pulses;
  const rejected = audio.pulses[5];
  const opened = audio.pulses[9];
  expect(note).toBe(15);
  expect(erase).not.toEqual(note);
  expect(rejected).toBeInstanceOf(Array);
  expect(opened).toBeInstanceOf(Array);
  expect(opened).not.toEqual(rejected);
  expect(audio.pulses).toEqual([note, erase, note, note, note, rejected, note, note, note, opened]);
  await expect(keys.getByRole('button', { disabled: true })).toHaveCount(12);
});
