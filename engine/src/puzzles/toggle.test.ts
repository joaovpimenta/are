import { describe, expect, it } from 'vitest';
import { createToggleLock } from './toggle';

const matrixItems = Array.from({ length: 6 }, (_, index) => ({
  id: String(index + 1),
  label: `Switch ${index + 1}`,
}));

describe('ToggleLock', () => {
  it('solves independent of toggle order and after untoggle/re-toggle (fixes old ordered-array bug)', () => {
    const machine = createToggleLock({
      id: 'matrix',
      items: matrixItems,
      solution: ['1', '4', '6'],
      validationMode: 'manual-submit',
    });

    let state = machine.initialState;
    // Toggle in reverse order + extra item, then untoggle extra item and re-toggle 4
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '6' });
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '4' });
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '2' });
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '1' });
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '2' }); // remove extra
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '4' }); // remove 4
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: '4' }); // add 4 back

    expect(state.activeIds).toEqual(['1', '4', '6']);
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');
    expect(machine.dispatch(state, { type: 'TOGGLE', itemId: '1' })).toBe(state);
    expect(machine.dispatch(state, { type: 'CLEAR' })).toBe(state);
  });

  it('supports auto-on-match, SET no-ops, error recovery, and reset', () => {
    const machine = createToggleLock({
      id: 'switches',
      items: [
        { id: 'N', label: 'North' },
        { id: 'E', label: 'East' },
        { id: 'S', label: 'South' },
      ],
      solution: ['N', 'S'],
      validationMode: 'auto-on-match',
    });

    let state = machine.initialState;
    expect(machine.dispatch(state, { type: 'SET', itemId: 'N', active: false })).toBe(state);
    expect(machine.dispatch(state, { type: 'TOGGLE', itemId: 'unknown' })).toBe(state);

    state = machine.dispatch(state, { type: 'SET', itemId: 'S', active: true });
    expect(state.status).toBe('active');
    state = machine.dispatch(state, { type: 'SET', itemId: 'S', active: false });
    expect(state.status).toBe('idle');

    state = machine.dispatch(state, { type: 'TOGGLE', itemId: 'S' });
    state = machine.dispatch(state, { type: 'TOGGLE', itemId: 'N' });
    expect(state.status).toBe('solved');

    const reset = machine.dispatch(state, { type: 'RESET' });
    expect(reset).toBe(machine.initialState);
  });
});
