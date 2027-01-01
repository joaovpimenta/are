// The same hammer strikes a string and its slightly stretched upper partials.
// Higher partials die out first. Each strike rings independently of the next.
const partials = [
  [1, 0.16, 1.65], [2.001, 0.081, 0.96], [3.005, 0.044, 0.62],
  [4.012, 0.022, 0.38], [6.041, 0.016, 0.13],
];

export const octave = ['Dó4', 'Dó♯4', 'Ré4', 'Ré♯4', 'Mi4', 'Fá4', 'Fá♯4', 'Sol4', 'Sol♯4', 'Lá4', 'Lá♯4', 'Si4'];

export function pianoSound() {
  let context: AudioContext | undefined;
  let output: DynamicsCompressorNode;
  const resume = () => {
    if (context && context.state !== 'running') void context.resume().catch(() => {});
  };
  return {
    resume,
    strike(note: string) {
      const semitone = octave.indexOf(note);
      if (semitone < 0) return;
      try {
        if (!context || context.state === 'closed') {
          const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Audio) return;
          context = new Audio({ latencyHint: 'interactive' });
          output = context.createDynamicsCompressor();
          output.threshold.value = -12;
          output.connect(context.destination);
        }
        resume();
        const now = context.currentTime;
        const frequency = 440 * 2 ** ((semitone - 9) / 12);
        for (const [multiple, volume, duration] of partials) {
          const string = context.createOscillator();
          const envelope = context.createGain();
          string.frequency.value = frequency * multiple;
          envelope.gain.setValueAtTime(0, now);
          envelope.gain.linearRampToValueAtTime(volume, now + 0.004);
          envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          string.connect(envelope).connect(output);
          string.start(now);
          string.stop(now + duration);
        }
      } catch {
        // A blocked audio device must never swallow the player's input.
      }
    },
    close() {
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = undefined;
    },
  };
}
