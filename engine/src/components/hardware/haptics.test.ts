// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { hapticContact, hapticMode, hapticPatterns, pulse, setHapticMode, subscribeHaptics, supportsHaptics } from './haptics';

const vibrate = vi.fn<(pattern: VibratePattern) => boolean>(() => true);

beforeEach(() => {
  vi.stubGlobal('navigator', { vibrate });
  setHapticMode('short');
  vibrate.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

it('keeps a finite, single vibration request per gesture and distinct outcomes', () => {
  for (const [name, value] of Object.entries(hapticPatterns)) {
    const durations = typeof value === 'number' ? [value] : value;
    expect(durations.length % 2).toBe(1);
    expect(durations.every(ms => Number.isInteger(ms) && ms > 0)).toBe(true);
    expect(durations.every((ms, i) => i % 2 ? ms >= 72 && ms <= 90 : ms <= 55)).toBe(true);
    pulse(name as keyof typeof hapticPatterns);
    expect(vibrate).toHaveBeenLastCalledWith(value);
  }
  expect(vibrate).toHaveBeenCalledTimes(Object.keys(hapticPatterns).length);
  const { blocked, seat, reject, success } = hapticPatterns;
  expect(new Set([blocked, seat, reject, success].map(pattern => pattern.join())).size).toBe(4);
  expect(success[0]).toBeLessThan(success[2]);
  expect(reject[0]).toBeGreaterThan(reject[2]);
});

it('lengthens only the impacts, previews the setting once and cancels immediately on off', () => {
  setHapticMode('long');
  setHapticMode('long');
  pulse('key');
  pulse('success');
  setHapticMode('off');
  pulse('reject');
  expect(vibrate.mock.calls).toEqual([[[15,84,29]], [20], [[31,84,54]], [0]]);
  expect(window.localStorage.getItem('are.haptics')).toBe('off');
});

const finger = { pointerType: 'touch', pointerId: 9, isPrimary: true };

it('waits for the first Android release, then strikes immediately from the second contact', () => {
  const userActivation = { hasBeenActive: false };
  vi.stubGlobal('navigator', { vibrate, userActivation });
  hapticContact.onPointerDownCapture(finger);
  pulse('blocked');
  expect(vibrate).not.toHaveBeenCalled();
  userActivation.hasBeenActive = true;
  hapticContact.onPointerUp({ pointerId: 8 });
  expect(vibrate).not.toHaveBeenCalled();
  hapticContact.onPointerUp(finger);
  expect(vibrate).toHaveBeenCalledWith(hapticPatterns.blocked);
  hapticContact.onPointerDownCapture(finger);
  pulse('note');
  expect(vibrate).toHaveBeenCalledTimes(2);
  hapticContact.onPointerUp(finger);
  expect(vibrate).toHaveBeenCalledTimes(2);
});

it('discards a cancelled first touch and lets the final result replace a pending contact', () => {
  const userActivation = { hasBeenActive: false };
  vi.stubGlobal('navigator', { vibrate, userActivation });
  hapticContact.onPointerDownCapture(finger);
  pulse('pin');
  hapticContact.onPointerCancel(finger);
  userActivation.hasBeenActive = true;
  hapticContact.onPointerUp(finger);
  expect(vibrate).not.toHaveBeenCalled();
  userActivation.hasBeenActive = false;
  hapticContact.onPointerDownCapture(finger);
  pulse('lift');
  userActivation.hasBeenActive = true;
  pulse('success');
  hapticContact.onPointerUp(finger);
  expect(vibrate.mock.calls).toEqual([[hapticPatterns.success]]);
});

it('syncs a preference from another tab without replaying its sample', () => {
  const changed = vi.fn();
  const unsubscribe = subscribeHaptics(changed);
  try {
    const update = (key: string | null, newValue: string | null) =>
      window.dispatchEvent(new StorageEvent('storage', { key, newValue }));
    update('are.haptics', 'long');
    expect(hapticMode()).toBe('long');
    update('are.haptics', 'unknown');
    expect(hapticMode()).toBe('short');
    update('are.haptics', 'off');
    update('another.setting', 'long');
    expect(hapticMode()).toBe('off');
    update(null, null);
    expect(hapticMode()).toBe('short');
    expect(changed).toHaveBeenCalledTimes(4);
    expect(vibrate.mock.calls).toEqual([[0]]);
  } finally {
    unsubscribe();
  }
});

it('keeps the local choice when access to storage is blocked', async () => {
  vi.resetModules();
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('denied'); });
  const isolated = await import('./haptics');
  expect(isolated.hapticMode()).toBe('short');
  isolated.setHapticMode('off');
  isolated.pulse('key');
  expect(isolated.hapticMode()).toBe('off');
  expect(vibrate.mock.calls).toEqual([[0]]);
});

it('ignores hidden pages, absent or restricted devices and a refused request', () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  pulse('note');
  hidden.mockReturnValue(false);
  expect(vibrate).not.toHaveBeenCalled();
  vibrate.mockReturnValueOnce(false).mockImplementationOnce(() => { throw new Error('denied'); });
  pulse('key');
  pulse('success');
  expect(vibrate).toHaveBeenCalledTimes(2);
  for (const disabled of [{}, { get vibrate() { throw new Error('blocked'); } }]) {
    vi.stubGlobal('navigator', disabled);
    expect(supportsHaptics()).toBe(false);
    expect(() => pulse('stamp')).not.toThrow();
  }
});
