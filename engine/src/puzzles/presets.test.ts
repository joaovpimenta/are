import { describe, expect, it } from 'vitest';
import { createCodeLock } from './code';
import { createDialLock } from './dial';
import { getActivePresetsByFamily, getPresetsByFamily, PUZZLE_PRESETS } from './presets';
import { createSequenceLock } from './sequence';
import { createTargetLock } from './target';
import { createToggleLock } from './toggle';

describe('PUZZLE_PRESETS deduplication catalog', () => {
  it('contains the 19 deduplicated presets (15 active, 4 standby with reasons) without grid-4x4 or grid-5x5', () => {
    expect(PUZZLE_PRESETS).toHaveLength(19);
    const ids = PUZZLE_PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(19);
    expect(ids.some((id) => id.includes('4x4') || id.includes('5x5'))).toBe(false);

    expect(getPresetsByFamily('code')).toHaveLength(4);
    expect(getPresetsByFamily('sequence')).toHaveLength(7);
    expect(getPresetsByFamily('toggle')).toHaveLength(3);
    expect(getPresetsByFamily('dial')).toHaveLength(3);
    expect(getPresetsByFamily('target')).toHaveLength(2);

    const active = PUZZLE_PRESETS.filter((preset) => preset.availability === 'active');
    const standby = PUZZLE_PRESETS.filter((preset) => preset.availability === 'standby');
    expect(active).toHaveLength(15);
    expect(standby.map((preset) => preset.id)).toEqual([
      'code-numeric',
      'sequence-compass',
      'toggle-levers',
      'target-real-gps',
    ]);
    for (const preset of standby) {
      expect(preset.standbyReason?.trim().length).toBeGreaterThan(10);
    }

    expect(getActivePresetsByFamily('code')).toHaveLength(3);
    expect(getActivePresetsByFamily('sequence')).toHaveLength(6);
    expect(getActivePresetsByFamily('toggle')).toHaveLength(2);
    expect(getActivePresetsByFamily('dial')).toHaveLength(3);
    expect(getActivePresetsByFamily('target')).toHaveLength(1);
  });

  it('constructs a valid machine for every preset and solves it using its configured solution', () => {
    for (const preset of PUZZLE_PRESETS) {
      switch (preset.family) {
        case 'code': {
          const machine = createCodeLock(preset.config);
          let state = machine.initialState;
          for (const field of preset.config.fields) {
            state = machine.dispatch(state, {
              type: 'SET_FIELD',
              fieldId: field.id,
              value: field.solution,
            });
          }
          if (state.status !== 'solved') {
            state = machine.dispatch(state, { type: 'SUBMIT' });
          }
          expect(state.status, preset.id).toBe('solved');
          break;
        }
        case 'sequence': {
          const machine = createSequenceLock(preset.config);
          let state = machine.initialState;
          for (const itemId of preset.config.solution) {
            state = machine.dispatch(state, { type: 'SELECT', itemId });
          }
          if (state.status !== 'solved') {
            state = machine.dispatch(state, { type: 'SUBMIT' });
          }
          expect(state.status, preset.id).toBe('solved');
          break;
        }
        case 'toggle': {
          const machine = createToggleLock(preset.config);
          let state = machine.initialState;
          for (const itemId of preset.config.solution) {
            state = machine.dispatch(state, { type: 'SET', itemId, active: true });
          }
          if (state.status !== 'solved') {
            state = machine.dispatch(state, { type: 'SUBMIT' });
          }
          expect(state.status, preset.id).toBe('solved');
          break;
        }
        case 'dial': {
          const machine = createDialLock(preset.config);
          let state = machine.initialState;
          for (const axis of preset.config.axes) {
            state = machine.dispatch(state, { type: 'SET', axisId: axis.id, value: axis.target });
          }
          if (state.status !== 'solved') {
            state = machine.dispatch(state, { type: 'SUBMIT' });
          }
          expect(state.status, preset.id).toBe('solved');
          break;
        }
        case 'target': {
          const machine = createTargetLock(preset.config);
          let state = machine.dispatch(machine.initialState, { type: 'SIMULATE_TARGET' });
          state = machine.dispatch(state, { type: 'SUBMIT' });
          expect(state.status, preset.id).toBe('solved');
          break;
        }
      }
    }
  });
});
