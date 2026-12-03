// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getNoteFrequency, playNote, resetSharedAudioContextForTest } from './noteAudio';

afterEach(() => {
  resetSharedAudioContextForTest();
  vi.unstubAllGlobals();
});

describe('noteAudio adapter', () => {
  it('looks up known note frequencies and ignores unknown notes', () => {
    expect(getNoteFrequency('Dó4')).toBeCloseTo(261.63);
    expect(getNoteFrequency('unknown')).toBeNull();
    expect(playNote('unknown')).toBe(false);
  });

  it('reuses a single lazy AudioContext and recovers if suspended', () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();
    const resume = vi.fn(async () => undefined);
    const ctorSpy = vi.fn();

    class FakeAudioContext {
      state = 'suspended';
      currentTime = 0;
      destination = {};
      constructor() { ctorSpy(); }
      resume = resume;
      createOscillator = () => ({ frequency: { value: 0 }, connect, start, stop });
      createGain = () => ({ gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect });
    }

    vi.stubGlobal('AudioContext', FakeAudioContext);

    expect(playNote('Dó4')).toBe(true);
    expect(playNote('Mi4')).toBe(true);
    expect(ctorSpy).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(start).toHaveBeenCalledTimes(2);
    expect(stop).toHaveBeenCalledTimes(2);
  });
});
