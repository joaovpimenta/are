import { describe, expect, it } from 'vitest';
import { createCodeLock, normalizeCodeValue } from './code';

describe('CodeLock', () => {
  it('validates config invariants', () => {
    expect(() => createCodeLock({ id: ' ', fields: [] })).toThrow(/non-empty/);
    expect(() => createCodeLock({ id: 'x', fields: [] })).toThrow(/at least one field/);
    expect(() => createCodeLock({
      id: 'dup',
      fields: [
        { id: 'a', label: 'A', solution: '1' },
        { id: 'a', label: 'B', solution: '2' },
      ],
    })).toThrow(/Duplicate/);
    expect(() => createCodeLock({
      id: 'bad-len',
      fields: [{ id: 'a', label: 'A', solution: '12', maxLength: 0 }],
    })).toThrow(/positive integer/);
  });

  it('filters digits, enforces maxLength, handles backspace/clear, and locks out when solved', () => {
    const machine = createCodeLock({
      id: 'keypad',
      validationMode: 'manual-submit',
      fields: [{ id: 'pin', label: 'PIN', solution: '1984', charset: 'digits', maxLength: 4 }],
    });

    let state = machine.initialState;
    expect(machine.dispatch(state, { type: 'SUBMIT' })).toBe(state);
    expect(machine.dispatch(state, { type: 'CLEAR' })).toBe(state);

    state = machine.dispatch(state, { type: 'APPEND', fieldId: 'pin', char: 'a' });
    expect(state).toBe(machine.initialState);

    state = machine.dispatch(state, { type: 'SET_FIELD', fieldId: 'pin', value: '12a3456' });
    expect(state.values.pin).toBe('1234');
    expect(state.status).toBe('active');

    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('error');
    expect(state.attempts).toBe(1);

    state = machine.dispatch(state, { type: 'BACKSPACE', fieldId: 'pin' });
    expect(state.values.pin).toBe('123');
    expect(state.status).toBe('active');

    state = machine.dispatch(state, { type: 'CLEAR', fieldId: 'pin' });
    expect(state.values.pin).toBe('');
    expect(state.status).toBe('idle');

    state = machine.dispatch(state, { type: 'SET_FIELD', fieldId: 'pin', value: '1984' });
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');
    expect(state.attempts).toBe(2);

    expect(machine.dispatch(state, { type: 'SET_FIELD', fieldId: 'pin', value: '0000' })).toBe(state);
    expect(machine.dispatch(state, { type: 'CLEAR' })).toBe(state);

    const reset = machine.dispatch(state, { type: 'RESET' });
    expect(reset).toBe(machine.initialState);
    expect(machine.dispatch(reset, { type: 'RESET' })).toBe(reset);
  });

  it('normalizes multi-field text codes and supports auto-on-length mode', () => {
    expect(normalizeCodeValue('  ATLAS ', 'trim-lower')).toBe('atlas');
    expect(normalizeCodeValue('  ATLAS ', 'exact')).toBe('  ATLAS ');

    const login = createCodeLock({
      id: 'login',
      fields: [
        { id: 'user', label: 'User', solution: 'professor', charset: 'text' },
        { id: 'pass', label: 'Pass', solution: 'escape', charset: 'text', masked: true },
      ],
    });
    let state = login.initialState;
    state = login.dispatch(state, { type: 'SET_FIELD', fieldId: 'user', value: '  PROFESSOR ' });
    state = login.dispatch(state, { type: 'SET_FIELD', fieldId: 'pass', value: 'Escape ' });
    state = login.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');

    const autoPin = createCodeLock({
      id: 'auto-pin',
      validationMode: 'auto-on-length',
      fields: [{ id: 'pin', label: 'PIN', solution: '07', charset: 'digits', maxLength: 2 }],
    });
    let autoState = autoPin.initialState;
    autoState = autoPin.dispatch(autoState, { type: 'APPEND', fieldId: 'pin', char: '0' });
    expect(autoState.status).toBe('active');
    autoState = autoPin.dispatch(autoState, { type: 'APPEND', fieldId: 'pin', char: '9' });
    expect(autoState.status).toBe('error');
    expect(autoState.attempts).toBe(1);
    autoState = autoPin.dispatch(autoState, { type: 'CLEAR' });
    autoState = autoPin.dispatch(autoState, { type: 'SET_FIELD', fieldId: 'pin', value: '07' });
    expect(autoState.status).toBe('solved');
  });
});
