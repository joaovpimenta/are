import { describe, expect, it } from 'vitest';
import {
  axisMatchesTarget,
  axisToAngleRadians,
  clockPointToAxisValue,
  createDialLock,
  normalizeAxisValue,
  stepAxisValue,
} from './dial';

describe('DialLock', () => {
  it('wraps cyclically when wrap=true and clamps cleanly at bounds when wrap=false', () => {
    const cyclic = { id: 'd', label: 'Dial', min: 0, max: 9, initial: 0, target: 7, wrap: true } as const;
    expect(stepAxisValue(0, -1, cyclic)).toBe(9);
    expect(stepAxisValue(9, 1, cyclic)).toBe(0);
    expect(normalizeAxisValue(-1, cyclic)).toBe(9);
    expect(axisToAngleRadians(0, cyclic)).toBeCloseTo(0);
    expect(clockPointToAxisValue(0, 1, cyclic)).toBe(0);
    expect(clockPointToAxisValue(1, 0, cyclic)).toBe(3);

    const linear = { id: 'f', label: 'Freq', min: 0, max: 99, initial: 41, target: 73, wrap: false } as const;
    expect(stepAxisValue(0, -1, linear)).toBe(0);
    expect(stepAxisValue(99, 1, linear)).toBe(99);
    expect(normalizeAxisValue(-10, linear)).toBe(0);
    expect(normalizeAxisValue(120, linear)).toBe(99);
  });

  it('prevents tuner wrap no-ops at bounds and solves on target', () => {
    const tuner = createDialLock({
      id: 'tuner',
      axes: [{ id: 'freq', label: 'Freq', min: 0, max: 99, initial: 41, target: 73, wrap: false }],
    });

    let state = tuner.dispatch(tuner.initialState, { type: 'SET', axisId: 'freq', value: 0 });
    expect(state.values.freq).toBe(0);
    expect(tuner.dispatch(state, { type: 'STEP', axisId: 'freq', direction: -1 })).toBe(state);

    state = tuner.dispatch(state, { type: 'SET', axisId: 'freq', value: 99 });
    expect(state.values.freq).toBe(99);
    expect(tuner.dispatch(state, { type: 'STEP', axisId: 'freq', direction: 1 })).toBe(state);

    state = tuner.dispatch(state, { type: 'SET', axisId: 'freq', value: 73 });
    expect(state.status).toBe('solved');
    expect(tuner.dispatch(state, { type: 'STEP', axisId: 'freq', direction: 1 })).toBe(state);
  });

  it('handles multi-axis cipher rotors and tolerance across wrap seam', () => {
    const seamAxis = { id: 'r', label: 'R', min: 0, max: 9, initial: 0, target: 0, wrap: true, tolerance: 1 } as const;
    expect(axisMatchesTarget(9, seamAxis)).toBe(true);
    expect(axisMatchesTarget(8, seamAxis)).toBe(false);

    const cipher = createDialLock({
      id: 'cipher',
      axes: [
        { id: 'r1', label: 'R1', min: 0, max: 9, initial: 0, target: 7, wrap: true },
        { id: 'r2', label: 'R2', min: 0, max: 9, initial: 0, target: 3, wrap: true },
        { id: 'r3', label: 'R3', min: 0, max: 9, initial: 0, target: 1, wrap: true },
      ],
    });

    let state = cipher.initialState;
    for (let i = 0; i < 3; i += 1) state = cipher.dispatch(state, { type: 'STEP', axisId: 'r1', direction: -1 });
    for (let i = 0; i < 3; i += 1) state = cipher.dispatch(state, { type: 'STEP', axisId: 'r2', direction: 1 });
    state = cipher.dispatch(state, { type: 'STEP', axisId: 'r3', direction: 1 });

    expect(state.values).toEqual({ r1: 7, r2: 3, r3: 1 });
    expect(state.status).toBe('solved');
    expect(cipher.dispatch(state, { type: 'RESET' })).toBe(cipher.initialState);
  });
});
