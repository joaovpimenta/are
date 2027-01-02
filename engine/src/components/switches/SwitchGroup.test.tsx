// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaultTheme } from '../../theme';
import { pulse } from '../hardware/haptics';
import { SwitchGroup } from './SwitchGroup';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));
vi.mock(import('../hardware/haptics'), async original => ({ ...await original(), pulse: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const cues = () => vi.mocked(pulse).mock.calls.map(([cue]) => cue);

it('distinguishes seating, pulling out and closing the last line, with no vibration on reset', () => {
  const props = { solution: [true, true], theme: defaultTheme, onSolved: vi.fn() };
  const { rerender } = render(<SwitchGroup {...props} />);
  const [a, b] = screen.getAllByRole('button');
  for (const button of [a, a, b, a, a]) fireEvent.click(button);
  rerender(<SwitchGroup {...props} resetKey={1} />);
  expect(props.onSolved).toHaveBeenCalledOnce();
  expect(cues()).toEqual(['seat', 'release', 'seat', 'success']);
});

it('lifts only once per drag, ignores a cancellation and suppresses the click after dropping', () => {
  render(<SwitchGroup solution={[true, true]} theme={defaultTheme} />);
  const [plug] = screen.getAllByRole('button');
  Object.defineProperty(plug, 'clientHeight', { value:120 });
  const send = (type: string, clientY: number) => fireEvent(plug, Object.assign(
    new MouseEvent(type, { bubbles:true, buttons:1, clientY }), { pointerId:1, isPrimary:true },
  ));
  for (const end of ['pointercancel', 'pointerup']) {
    send('pointerdown', 90);
    send('pointermove', 102);
    expect(cues()).toEqual(end === 'pointercancel' ? [] : ['lift']);
    send('pointermove', 70);
    send('pointermove', 52);
    send(end, 52);
  }
  fireEvent.click(plug, { detail:1 });
  expect(cues()).toEqual(['lift', 'lift', 'seat']);
});
