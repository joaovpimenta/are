// On the Mi 6, short gaps made Android report the second impact twice.
// Keep the two strikes separate, without delaying input or scheduling timers.
const gap = 84;

// Milliseconds, alternating motor and rest. The first impact is the contact.
// A rising pair means success, a falling pair means the mechanism refused it.
export const hapticPatterns = {
  paper: 6, lift: 7, clear: 8, release: 11,
  key: 12, type: 14, note: 15, glass: 9, pin: 13, compass: 17,
  tooth: 10, rotor: 14, radio: 7, band: [8, gap, 8],
  lever: [19, gap, 8], seat: [9, gap, 17], stamp: 27,
  blocked: [22, gap, 10], reject: [32, gap, 16], success: [18, gap, 32],
} as const;

export type HapticCue = keyof typeof hapticPatterns;
export type HapticMode = 'short' | 'long' | 'off';
const preference = 'are.haptics';
let mode: HapticMode | undefined;
const subscribers = new Set<() => void>();
let firstContact: { id: number; cue?: HapticCue } | undefined;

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

// On Android a finger can strike a key before the page has user activation.
// Only that first contact may wait for release. A later outcome in the same
// gesture supersedes it, and scrolling or cancelling leaves nothing to play.
export const hapticContact = {
  onPointerDownCapture(e: Pick<PointerEvent, 'isPrimary' | 'pointerId' | 'pointerType'>) {
    if (!e.isPrimary) return;
    firstContact = e.pointerType !== 'mouse' && navigator.userActivation?.hasBeenActive === false
      ? { id: e.pointerId } : undefined;
  },
  onPointerUp(e: Pick<PointerEvent, 'pointerId'>) {
    if (firstContact?.id !== e.pointerId) return;
    const { cue } = firstContact;
    firstContact = undefined;
    if (cue && navigator.userActivation?.hasBeenActive) pulse(cue);
  },
  onPointerCancel(e: Pick<PointerEvent, 'pointerId'>) {
    if (firstContact?.id === e.pointerId) firstContact = undefined;
  },
};

export function pulse(cue: HapticCue) {
  if (typeof document === 'undefined' || document.hidden || hapticMode() === 'off') return;
  if (firstContact && navigator.userActivation?.hasBeenActive === false) {
    firstContact.cue = cue;
    return;
  }
  firstContact = undefined;
  const pattern = hapticPatterns[cue];
  // The Web Vibration API controls duration, not force. Keep the gaps and
  // the timing of the mechanism itself independent of the chosen duration.
  const duration = (ms: number) => mode === 'long' ? Math.round(ms * 1.7) : ms;
  send(typeof pattern === 'number' ? duration(pattern) :
    pattern.map((ms, i) => i % 2 ? ms : duration(ms)));
}

function apply(next: HapticMode) {
  firstContact = undefined;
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
