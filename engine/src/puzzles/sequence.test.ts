import { describe, expect, it } from 'vitest';
import { createSequenceLock } from './sequence';

const items = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
  { id: 'c', label: 'C' },
  { id: 'd', label: 'D' },
] as const;

describe('SequenceLock', () => {
  it('validates config constraints', () => {
    expect(() => createSequenceLock({
      id: 'unique-err',
      items,
      solution: ['a', 'a'],
      allowRepeats: false,
    })).toThrow(/cannot repeat/);
    expect(() => createSequenceLock({
      id: 'unknown-sol',
      items,
      solution: ['z'],
    })).toThrow(/unknown item/);
  });

  it('blocks duplicate selection when allowRepeats=false, locks while in error, and allows UNDO/CLEAR recovery', () => {
    const machine = createSequenceLock({
      id: 'seq',
      items,
      solution: ['b', 'd', 'a'],
      allowRepeats: false,
      validationMode: 'auto-at-length',
    });

    let state = machine.initialState;
    state = machine.dispatch(state, { type: 'SELECT', itemId: 'b' });
    expect(machine.dispatch(state, { type: 'SELECT', itemId: 'b' })).toBe(state);
    expect(machine.dispatch(state, { type: 'SELECT', itemId: 'missing' })).toBe(state);

    state = machine.dispatch(state, { type: 'SELECT', itemId: 'a' });
    state = machine.dispatch(state, { type: 'SELECT', itemId: 'd' });
    expect(state.status).toBe('error');
    expect(state.attempts).toBe(1);

    // Selecting while in error must be blocked
    expect(machine.dispatch(state, { type: 'SELECT', itemId: 'c' })).toBe(state);

    // Undo recovers from error
    state = machine.dispatch(state, { type: 'UNDO' });
    expect(state.status).toBe('active');
    expect(state.selection).toEqual(['b', 'a']);

    state = machine.dispatch(state, { type: 'CLEAR' });
    expect(state.status).toBe('idle');
    expect(state.selection).toEqual([]);

    for (const itemId of ['b', 'd', 'a']) {
      state = machine.dispatch(state, { type: 'SELECT', itemId });
    }
    expect(state.status).toBe('solved');
    expect(machine.dispatch(state, { type: 'UNDO' })).toBe(state);
    expect(machine.dispatch(state, { type: 'CLEAR' })).toBe(state);
  });

  it('supports allowRepeats=true and manual-submit mode', () => {
    const machine = createSequenceLock({
      id: 'melody',
      items,
      solution: ['a', 'b', 'a'],
      allowRepeats: true,
      validationMode: 'manual-submit',
    });

    let state = machine.initialState;
    expect(machine.dispatch(state, { type: 'SUBMIT' })).toBe(state);

    for (const itemId of ['a', 'b', 'a']) {
      state = machine.dispatch(state, { type: 'SELECT', itemId });
    }
    expect(state.status).toBe('active');
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');
  });
});
