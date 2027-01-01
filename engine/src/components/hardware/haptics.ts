// Milliseconds, alternating motor and rest. The first impact is the contact.
// A rising pair means success, a falling pair means the mechanism refused it.
export const hapticPatterns = {
  paper: 6, lift: 7, clear: 8, release: 11,
  key: 12, type: 14, note: 15, glass: 9, pin: 13, compass: 17,
  tooth: 10, rotor: 14, radio: 7, band: [8, 26, 8],
  lever: [19, 19, 8], seat: [9, 16, 17], stamp: 27,
  blocked: [22, 24, 10], reject: [32, 40, 16], success: [18, 55, 32],
} as const;

export type HapticCue = keyof typeof hapticPatterns;
export type HapticMode = 'short' | 'long' | 'off';
const preference = 'are.haptics';
let mode: HapticMode | undefined;
const subscribers = new Set<() => void>();

function parse(value: string | null): HapticMode {
  return value === 'off' || value === 'long' ? value : 'short';
}

export function hapticMode(): HapticMode {
  if (!mode) {
    try { mode = parse(window.localStorage.getItem(preference)); }
    catch { mode = 'short'; }
  }
  return mode;
}

export function supportsHaptics() {
  try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; }
  catch { return false; }
}

function send(pattern: VibratePattern) {
  try {
    if (supportsHaptics()) navigator.vibrate(pattern);
  } catch { /* Disabled by the host. Sound and visual feedback are independent. */ }
}

export function pulse(cue: HapticCue) {
  if (typeof document === 'undefined' || document.hidden || hapticMode() === 'off') return;
  const pattern = hapticPatterns[cue];
  // The Web Vibration API controls duration, not force. Keep the gaps and
  // the timing of the mechanism itself independent of the chosen duration.
  const duration = (ms: number) => mode === 'long' ? Math.round(ms * 1.7) : ms;
  send(typeof pattern === 'number' ? duration(pattern) :
    pattern.map((ms, i) => i % 2 ? ms : duration(ms)));
}

function apply(next: HapticMode) {
  mode = next;
  if (mode === 'off') send(0);
  for (const update of subscribers) update();
}

export function setHapticMode(next: HapticMode) {
  if (next === hapticMode()) return;
  try { window.localStorage.setItem(preference, next); }
  catch { /* Keep this tab's choice even without persistent storage. */ }
  apply(next);
  if (next !== 'off') pulse('seat');
}

function sync(event: StorageEvent) {
  if (event.key === preference || event.key === null) apply(parse(event.newValue));
}

export function subscribeHaptics(update: () => void) {
  if (!subscribers.size) window.addEventListener('storage', sync);
  subscribers.add(update);
  return () => {
    subscribers.delete(update);
    if (!subscribers.size) window.removeEventListener('storage', sync);
  };
}
