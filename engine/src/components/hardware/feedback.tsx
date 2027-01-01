import { useEffect } from 'react';

const impacts = {
  key: [935, 0.063, 9], lever: [173, 0.15, 20], tooth: [1170, 0.047, 10],
  glass: [1520, 0.23, 8], pin: [670, 0.08, 12], paper: [90, 0.14, 6],
  radio: [310, 0.061, 6], stamp: [119, 0.18, 18], reject: [86, 0.22, 25],
} as const;
type Action = keyof typeof impacts;

// All objects on a page share a single lazy audio device, including the archive.
let device: AudioContext | undefined;
let owners = 0;
const buffers = new Map<Action, AudioBuffer>();
function impact(audio: AudioContext, action: Action) {
  let sound = buffers.get(action);
  if (!sound) {
    const [pitch, duration] = impacts[action];
    sound = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
    const samples = sound.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / audio.sampleRate;
      const phase = 2 * Math.PI * pitch * t;
      const snap = (Math.random() - 0.5) * Math.exp(-t * 440);
      const body = Math.sin(phase) + 0.48 * Math.sin(2.67 * phase);
      const noise = action === 'paper' || action === 'radio';
      samples[i] = snap * 0.55 + (noise ? Math.random() - 0.5 : body) * 0.17 * Math.exp(-7 * t / duration);
    }
    buffers.set(action, sound);
  }
  const source = audio.createBufferSource();
  source.buffer = sound;
  source.connect(audio.destination);
  return source;
}

function strike(action: Action, open = false) {
  try {
    navigator.vibrate?.(open ? [18, 55, 32] : impacts[action][2]);
  } catch { /* The browser may block haptics. */ }
  try {
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    device ??= new Audio({ latencyHint: 'interactive' });
    if (device.state !== 'running') void device.resume().catch(() => {});
    // Prepare both samples before reading the clock. Buffer allocation on a
    // slow device must not change the delay between the tooth and the bolt.
    const first = impact(device, action);
    const second = open ? impact(device, 'lever') : action === 'reject' ? impact(device, 'reject') : undefined;
    const start = device.currentTime;
    first.start(start);
    second?.start(start + (open ? 0.075 : 0.11));
  } catch { /* Keep the mechanism playable on hosts with audio disabled. */ }
}

export function useFeedback() {
  useEffect(() => {
    owners++;
    return () => {
      if (--owners > 0) return;
      if (device && device.state !== 'closed') void device.close().catch(() => {});
      device = undefined;
      buffers.clear();
    };
  }, []);
  return strike;
}
