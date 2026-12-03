const noteFrequencies: Record<string, number> = {
  'Dó4': 261.63,
  'Ré4': 293.66,
  'Mi4': 329.63,
  'Fá4': 349.23,
  'Sol4': 392,
  'Lá4': 440,
  'Si4': 493.88,
};

let sharedAudioContext: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') {
    return null;
  }
  if (!sharedAudioContext) {
    try {
      sharedAudioContext = new window.AudioContext();
    } catch {
      sharedAudioContext = null;
    }
  }
  return sharedAudioContext;
}

export function getNoteFrequency(note: string): number | null {
  return noteFrequencies[note] ?? null;
}

export function playNote(note: string): boolean {
  const frequency = getNoteFrequency(note);
  if (!frequency) return false;
  const context = getSharedAudioContext();
  if (!context) return false;

  try {
    if (context.state === 'suspended') {
      void context.resume();
    }
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.12, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.45);
    return true;
  } catch {
    return false;
  }
}

export function resetSharedAudioContextForTest(): void {
  sharedAudioContext = null;
}
