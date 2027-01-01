import type { Page } from '@playwright/test';

// Only substitute the last hop to the motor. Exercise the real browser input,
// puzzle state and feedback path, including platforms without Vibration API.
export async function recordHaptics(page: Page) {
  await page.addInitScript(() => {
    const recorded: VibratePattern[] = [];
    Object.defineProperty(navigator, 'vibrate', {
      value: (pattern: VibratePattern) => { recorded.push(pattern); return true; },
    });
    Object.assign(window, { readPulses: () => recorded.splice(0) });
  });
}

export const pulses = (page: Page) => page.evaluate(() =>
  (window as Window & typeof globalThis & { readPulses: () => VibratePattern[] }).readPulses());
