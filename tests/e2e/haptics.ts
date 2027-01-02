import type { Page } from '@playwright/test';

// Only substitute the last hop to the motor. Exercise the real browser input,
// puzzle state and feedback path, including platforms without Vibration API.
export async function recordHaptics(page: Page, activateOnRelease = false) {
  await page.addInitScript((waitForRelease) => {
    // Chrome 101 on Android 9 refuses a vibration during the first touchstart.
    const activation = { hasBeenActive: !waitForRelease };
    if (waitForRelease) {
      Object.defineProperty(navigator, 'userActivation', { value: activation });
      document.addEventListener('pointerup', () => { activation.hasBeenActive = true; }, { capture: true, once: true });
    }
    const recorded: VibratePattern[] = [];
    Object.defineProperty(navigator, 'vibrate', {
      value: (pattern: VibratePattern) => {
        if (!activation.hasBeenActive) return false;
        recorded.push(pattern);
        return true;
      },
    });
    Object.assign(window, { readPulses: () => recorded.splice(0) });
  }, activateOnRelease);
}

export const pulses = (page: Page) => page.evaluate(() =>
  (window as Window & typeof globalThis & { readPulses: () => VibratePattern[] }).readPulses());
