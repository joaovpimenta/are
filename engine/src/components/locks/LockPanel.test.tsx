// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultTheme } from '../../theme';
import { pulse } from '../hardware/haptics';
import { LockPanel } from './LockPanel';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));

vi.mock(import('../hardware/haptics'), async original => ({ ...await original(), pulse: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

const cues = () => vi.mocked(pulse).mock.calls.map(([cue]) => cue);
const button = (name: string) => screen.getByRole('button', { name });
const onScreen = new DOMRect(0, 0, 320, 320);
const offScreen = new DOMRect(0, -510, 320, 320);
const location = { latitude: 0, longitude: 0, toleranceMeters: 10 };

describe('LockPanel', () => {
  it('operates the numeric lock with a dedicated keypad input', () => {
    const onSolved = vi.fn();
    render(<LockPanel definition={{ id: 'numeric', kind: 'numeric', solution: '1234' }} theme={defaultTheme} onSolved={onSolved} />);

    fireEvent.change(screen.getByLabelText('Código numérico'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));

    expect(onSolved).toHaveBeenCalledOnce();
    expect(cues()).toEqual(['key', 'success']);
    expect(screen.getByText('Cadeado aberto. Solução confirmada.')).toBeVisible();
  });

  it('keeps login identifier and password as separate inputs', () => {
    const onSolved = vi.fn();
    render(<LockPanel definition={{ id: 'login', kind: 'login', solution: 'professor:escape' }} theme={defaultTheme} onSolved={onSolved} />);

    fireEvent.change(screen.getByLabelText('Identificador'), { target: { value: 'professor' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'escape' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));

    expect(onSolved).toHaveBeenCalledOnce();
    expect(cues()).toEqual(['type', 'type', 'success']);
  });

  it('accepts unordered switch combinations in any activation order', () => {
    const onSolved = vi.fn();
    render(<LockPanel definition={{ id: 'switches', kind: 'switches', solution: ['1', '4', '6'], columns: 4 }} theme={defaultTheme} onSolved={onSolved} />);

    for (const value of ['6', '1', '4']) fireEvent.click(screen.getByRole('button', { name: value }));
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));

    expect(onSolved).toHaveBeenCalledOnce();
    expect(cues()).toEqual(['lever', 'lever', 'lever', 'success']);
  });
});

describe('Lock feedback', () => {
  it.each([
    { kind: 'pattern', name: '1', expected: ['pin'] },
    { kind: 'ordered-switches', name: '1', expected: ['lever'] },
    { kind: 'switches', name: '1', expected: ['lever', 'release'] },
    { kind: 'grid-4x4', name: '1', expected: ['glass', 'release'] },
    { kind: 'grid-5x5', name: '1', expected: ['stamp', 'release'] },
    { kind: 'colors', name: 'Azul', expected: ['glass', 'glass'] },
  ] as const)('distinguishes repeat, release and reset for $kind', ({ kind, name, expected }) => {
    const definition = { id: kind, kind, solution: [name] };
    const { rerender } = render(<LockPanel definition={definition} theme={defaultTheme} />);
    const key = button(name);
    fireEvent.click(key);
    fireEvent.click(key);
    fireEvent.click(button('Limpar'));
    rerender(<LockPanel definition={definition} theme={defaultTheme} resetKey={1} />);
    expect(cues()).toEqual([...expected, 'clear']);
  });

  it('distinguishes typing, backspace, rejection and return, skipping unchanged input and locked keys', () => {
    render(<LockPanel definition={{ id: 'password', kind: 'password', solution: 'a' }} theme={defaultTheme} />);
    const paper = screen.getByLabelText('Senha');
    fireEvent.keyDown(paper, { key: 'Enter', repeat: true });
    fireEvent.keyDown(paper, { key: 'Enter', isComposing: true });
    const erase = screen.getByLabelText('Apagar letra');
    const letter = screen.getByLabelText('Tecla a');
    const submit = screen.getByLabelText('Validar');
    for (const key of [erase, letter, erase, submit, letter, submit, letter]) fireEvent.click(key);
    expect(cues()).toEqual(['type', 'release', 'reject', 'type', 'success']);
  });

  it('registers a moving thread once per pin even when several samples share one frame', () => {
    render(<LockPanel definition={{ id: 'pattern', kind: 'pattern', solution: ['1', '2'] }} theme={defaultTheme} />);
    const map = button('1').parentElement!;
    vi.spyOn(map, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    const touch = (type: string, clientX: number) => Object.assign(
      new MouseEvent(type, { bubbles: true, clientX, clientY: 13 }), { pointerId: 1, isPrimary: true, pointerType: 'touch' },
    );
    fireEvent(map, touch('pointerdown', 18));
    act(() => {
      for (const x of [50, 51, 52, 18]) map.dispatchEvent(touch('pointermove', x));
    });
    fireEvent(map, touch('pointerup', 18));
    fireEvent.click(button('Validar'));
    expect(cues()).toEqual(['pin', 'pin', 'success']);
  });

  it('gives one pulse per piano strike, including the verdict, and ignores keyboard auto-repeat', () => {
    render(<LockPanel definition={{ id: 'music', kind: 'musical', solution: ['Dó4', 'Mi4'] }} theme={defaultTheme} />);
    const key = button('Tocar Dó4');
    fireEvent.keyDown(key, { key: 'Enter' });
    fireEvent.keyDown(key, { key: 'Enter', repeat: true });
    fireEvent.keyUp(key, { key: 'Enter' });
    fireEvent.click(key);
    fireEvent.click(key);
    fireEvent.click(button('Tocar Mi4'));
    expect(cues()).toEqual(['note', 'reject', 'note', 'success']);
  });

  it('does not pulse for the 12 px drag between two accepted taps (#26)', () => {
    render(<LockPanel definition={{ id: 'direction', kind: 'direction', solution: ['↑', '→'] }} theme={defaultTheme} />);
    const touch = (key: HTMLElement, type: string, clientX = 0) => fireEvent(key, Object.assign(
      new MouseEvent(type, { bubbles: true, clientX }), { pointerId: 1, isPrimary: true, pointerType: 'touch' },
    ));
    for (const [name, drag] of [['↑', false], ['→', true], ['→', false]] as const) {
      const arrow = button(name);
      touch(arrow, 'pointerdown');
      if (drag) touch(arrow, 'pointermove', 12);
      touch(arrow, 'pointerup');
      fireEvent.click(arrow, { detail: 1 });
    }
    fireEvent.click(button('Validar'));
    expect(cues()).toEqual(['compass', 'compass', 'success']);
  });

  it('waits for the compass verdict, allowing clear to cancel it and suppressing extra taps', () => {
    vi.useFakeTimers();
    render(<LockPanel definition={{ id: 'compass', kind: 'compass', solution: ['N', 'E'] }} theme={defaultTheme} />);
    vi.spyOn(screen.getByRole('group'), 'getBoundingClientRect').mockReturnValue(onScreen);
    for (const name of ['N', 'E', 'Limpar']) fireEvent.click(button(name));
    act(() => vi.advanceTimersByTime(200));
    expect(cues()).toEqual(['compass', 'clear']);
    for (const name of ['N', 'S', 'E']) fireEvent.click(button(name));
    expect(cues()).toEqual(['compass', 'clear', 'compass']);
    act(() => vi.advanceTimersByTime(200));
    expect(cues().at(-1)).toBe('reject');
  });

  it('keeps manual bearings available after denied permission', async () => {
    vi.stubGlobal('DeviceOrientationEvent', class extends Event {
      static async requestPermission() { return 'denied'; }
    });
    render(<LockPanel definition={{ id: 'compass', kind: 'compass', solution: ['N', 'NE'] }} theme={defaultTheme} />);
    vi.spyOn(screen.getByRole('group'), 'getBoundingClientRect').mockReturnValue(onScreen);
    const activate = button('ATIVAR BÚSSOLA');
    vi.spyOn(activate, 'getBoundingClientRect').mockReturnValue(onScreen);
    await act(async () => { fireEvent.click(activate); });
    fireEvent.click(button('N'));
    expect(cues()).toEqual(['reject', 'compass']);
  });

  it('keeps offscreen compass registrations silent without dropping any bearing', () => {
    vi.useFakeTimers();
    render(<LockPanel definition={{ id: 'compass', kind: 'compass', solution: ['N', 'NE', 'E', 'SE'] }} theme={defaultTheme} />);
    const bounds = vi.spyOn(screen.getByRole('group'), 'getBoundingClientRect').mockReturnValue(onScreen);
    const heading = (degrees: number) => fireEvent(window, Object.assign(
      new Event('deviceorientationabsolute'), { alpha: 360 - degrees, absolute: true },
    ));
    heading(0);
    heading(45);
    heading(45);
    bounds.mockReturnValue(offScreen);
    heading(90);
    bounds.mockReturnValue(onScreen);
    heading(135);
    act(() => vi.advanceTimersByTime(200));
    expect(cues()).toEqual(['compass', 'compass', 'success']);
  });

  it('only pulses for a new map position or an explicit verdict', () => {
    render(<LockPanel definition={{ id: 'map', kind: 'virtual-geolocation', solution: '', location }} theme={defaultTheme} />);
    const map = button('Selecionar ponto no mapa virtual');
    fireEvent.click(map);
    fireEvent.click(map);
    fireEvent.keyDown(map, { key: 'ArrowRight' });
    fireEvent.keyDown(map, { key: 'ArrowLeft' });
    fireEvent.click(button('Validar'));
    expect(cues()).toEqual(['pin', 'pin', 'pin', 'success']);
  });

  it('signals one GPS result, ignoring superseded, cleared and offscreen replies', () => {
    const getCurrentPosition = vi.fn<(found: PositionCallback, failed: () => void) => void>();
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } });
    const definition = { id: 'gps', kind: 'real-geolocation', solution: '', location, allowLocationSimulation: true } as const;
    render(<LockPanel definition={definition} theme={defaultTheme} />);
    const bounds = vi.spyOn(screen.getByRole('group'), 'getBoundingClientRect').mockReturnValue(onScreen);
    const gps = button('Usar localização do dispositivo');
    const found = (index: number) => act(() => getCurrentPosition.mock.calls[index][0]({
      coords: { latitude: 0, longitude: 0, accuracy: 4 },
    } as GeolocationPosition));
    fireEvent.click(gps);
    fireEvent.click(button('Limpar'));
    found(0);
    fireEvent.click(gps);
    fireEvent.click(gps);
    found(1);
    act(() => getCurrentPosition.mock.calls[2][1]());
    fireEvent.click(gps);
    bounds.mockReturnValue(offScreen);
    found(3);
    expect(screen.getByRole('status')).toHaveTextContent('Posição recebida');
    expect(cues()).toEqual(['clear', 'reject']);
    bounds.mockReturnValue(onScreen);
    fireEvent.click(gps);
    found(4);
    fireEvent.click(gps);
    fireEvent.click(button('Simular posição de teste'));
    found(5);
    fireEvent.click(button('Validar'));
    expect(cues()).toEqual(['clear', 'reject', 'seat', 'seat', 'success']);
  });
});
