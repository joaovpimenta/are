// A spring tapping a tooth, followed by the heavier bolt when the safe opens.
// Generated at the device's sample rate, only after a user gesture.
export function dialFeedback() {
  let context: AudioContext | undefined;
  let tick: AudioBuffer | undefined;
  let bolt: AudioBuffer | undefined;

  function impact(audio: AudioContext, duration: number, pitch: number) {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / audio.sampleRate;
      const phase = 2 * Math.PI * pitch * t;
      const snap = (Math.random() - 0.5) * Math.exp(-t * 440);
      const body = Math.sin(phase) + 0.48 * Math.sin(2.67 * phase);
      samples[i] = snap * 0.55 + body * 0.17 * Math.exp(-7 * t / duration);
    }
    return buffer;
  }

  function play(audio: AudioContext, sound: AudioBuffer, offset: number) {
    const source = audio.createBufferSource();
    source.buffer = sound;
    source.connect(audio.destination);
    source.start(audio.currentTime + offset);
  }

  return {
    click(open: boolean) {
      try {
        navigator.vibrate?.(open ? [18, 55, 32] : 10);
      } catch { /* Haptics may be unavailable in embedded browsers. */ }
      try {
        const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Audio) return;
        context ??= new Audio({ latencyHint: 'interactive' });
        if (context.state !== 'running') void context.resume().catch(() => {});
        tick ??= impact(context, 0.047, 1170);
        play(context, tick, 0);
        if (open) {
          bolt ??= impact(context, 0.16, 157);
          play(context, bolt, 0.075);
        }
      } catch { /* A blocked audio device must not impede the mechanism. */ }
    },
    close() {
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = undefined;
    },
  };
}
