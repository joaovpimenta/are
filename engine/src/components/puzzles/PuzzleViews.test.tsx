// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as noteAudio from '../../input/noteAudio';
import { getPuzzlePresetById } from '../../puzzles/presets';
import { defaultTheme } from '../../theme';
import { CodeLockView } from './CodeLockView';
import { DialLockView } from './DialLockView';
import { SequenceLockView } from './SequenceLockView';
import { TargetLockView } from './TargetLockView';
import { ToggleLockView } from './ToggleLockView';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Puzzle DOM Views', () => {
  it('CodeLockView handles keypad digits, login fields, error attempts, and solved lockout', () => {
    const keypad = getPuzzlePresetById('code-keypad')!;
    if (keypad.family !== 'code') throw new Error('Expected code preset');
    const onStatus = vi.fn();

    render(
      <CodeLockView
        config={keypad.config}
        theme={defaultTheme}
        title="Keypad"
        onStatusChange={onStatus}
      />,
    );

    for (const digit of ['0', '0', '0', '0']) {
      fireEvent.click(screen.getByRole('button', { name: digit }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.getByText('Código incorreto (tentativa 1). Ajuste e tente novamente.')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'C' }));
    for (const digit of ['1', '9', '8', '4']) {
      fireEvent.click(screen.getByRole('button', { name: digit }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.getByText('Código confirmado. Acesso liberado.')).toBeVisible();
    expect(screen.getByRole('button', { name: '1' })).toBeDisabled();

    cleanup();

    const login = getPuzzlePresetById('code-login')!;
    if (login.family !== 'code') throw new Error('Expected code preset');
    render(<CodeLockView config={login.config} theme={defaultTheme} title="Login" />);

    fireEvent.change(screen.getByLabelText('Identificador'), { target: { value: '  PROFESSOR ' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'escape' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Código confirmado');
    expect(screen.getByLabelText('Identificador')).toBeDisabled();
  });

  it('SequenceLockView supports symbols, compass deviceorientationauto-submit, and error recovery', () => {
    vi.useFakeTimers();
    const compass = getPuzzlePresetById('sequence-compass')!;
    if (compass.family !== 'sequence') throw new Error('Expected sequence preset');
    const onStatus = vi.fn();

    render(
      <SequenceLockView
        config={compass.config}
        adapter={compass.adapter}
        theme={defaultTheme}
        title="Bússola"
        onStatusChange={onStatus}
      />,
    );

    for (const heading of [0, 45, 90, 135]) {
      act(() => {
        const event = new Event('deviceorientationabsolute');
        Object.defineProperties(event, {
          alpha: { value: (360 - heading) % 360 },
          absolute: { value: true },
        });
        window.dispatchEvent(event);
      });
    }

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByRole('status')).toHaveTextContent('Sequência correta confirmada.');
    expect(screen.getByRole('button', { name: 'N' })).toBeDisabled();

    cleanup();
    vi.useRealTimers();

    const symbols = getPuzzlePresetById('sequence-symbols')!;
    if (symbols.family !== 'sequence') throw new Error('Expected sequence preset');
    render(<SequenceLockView config={symbols.config} theme={defaultTheme} title="Símbolos" />);

    for (const name of ['Triângulo', 'Quadrado', 'Círculo', 'Estrela']) {
      fireEvent.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByRole('status')).toHaveTextContent('Sequência incorreta');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    for (const name of ['Quadrado', 'Losango', 'Triângulo', 'Estrela']) {
      fireEvent.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByRole('status')).toHaveTextContent('Sequência correta confirmada.');
  });

  it('ToggleLockView solves unordered matrix selections in any order', () => {
    const matrix = getPuzzlePresetById('toggle-matrix')!;
    if (matrix.family !== 'toggle') throw new Error('Expected toggle preset');

    render(<ToggleLockView config={matrix.config} theme={defaultTheme} title="Matriz" />);

    // Activate in reverse order with an extra mistake, then undo the mistake
    for (const n of ['16', '13', '11', '8', '6', '4', '1']) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Interruptor ${n}:`) }));
    }
    fireEvent.click(screen.getByRole('button', { name: /^Interruptor 8:/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByRole('status')).toHaveTextContent('Combinação correta confirmada.');
    expect(screen.getByRole('button', { name: /^Interruptor 1:/ })).toBeDisabled();
  });

  it('DialLockView clamps linear tuner at bounds and solves multi-axis cipher rotors', () => {
    const tuner = getPuzzlePresetById('dial-tuner')!;
    if (tuner.family !== 'dial') throw new Error('Expected dial preset');

    render(<DialLockView config={tuner.config} theme={defaultTheme} title="Tuner" />);
    const slider = screen.getByRole('slider', { name: 'Frequência' });
    fireEvent.change(slider, { target: { value: '99' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aumentar frequência' }));
    expect(slider).toHaveValue('99'); // clamped, does not wrap to 0

    fireEvent.change(slider, { target: { value: '73' } });
    expect(screen.getByText('Alinhamento confirmado.')).toBeVisible();
    expect(slider).toBeDisabled();

    cleanup();

    const cipher = getPuzzlePresetById('dial-cipher')!;
    if (cipher.family !== 'dial') throw new Error('Expected dial preset');
    render(<DialLockView config={cipher.config} theme={defaultTheme} title="Cipher" />);

    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole('button', { name: 'Diminuir rotor 1' }));
    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole('button', { name: 'Aumentar rotor 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aumentar rotor 3' }));

    expect(screen.getByText('Alinhamento confirmado.')).toBeVisible();
    expect(screen.getByText('rotores=731')).toBeInTheDocument();
  });

  it('TargetLockView handles virtual-map center/offset clicks and device GPS success/denied/simulation', () => {
    const virtualMap = getPuzzlePresetById('target-virtual-map')!;
    if (virtualMap.family !== 'target') throw new Error('Expected target preset');

    render(<TargetLockView config={virtualMap.config} theme={defaultTheme} title="Mapa" />);
    const mapButton = screen.getByRole('button', { name: 'Selecionar ponto no mapa virtual' });
    vi.spyOn(mapButton, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Click far corner -> error with computed meters
    fireEvent.click(mapButton, { detail: 1, clientX: 0, clientY: 0 });
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Fora do alvo: distância \d+ m/);

    // Keyboard activation (detail=0) selects center -> solved
    fireEvent.click(mapButton, { detail: 0 });
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Localização confirmada dentro da tolerância.');

    cleanup();

    const gps = getPuzzlePresetById('target-real-gps')!;
    if (gps.family !== 'target') throw new Error('Expected target preset');

    // Mock navigator.geolocation denial, then success
    const getCurrentPosition = vi
      .fn()
      .mockImplementationOnce((_ok, err) => err(new Error('denied')))
      .mockImplementationOnce((ok) => ok({ coords: { latitude: -19.9323, longitude: -43.9376, accuracy: 12 } }));
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } });

    render(<TargetLockView config={gps.config} theme={defaultTheme} title="GPS" />);
    fireEvent.click(screen.getByRole('button', { name: 'Usar localização do dispositivo' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Não foi possível obter o GPS/);

    fireEvent.click(screen.getByRole('button', { name: 'Usar localização do dispositivo' }));
    expect(screen.getByText(/-19\.93230,-43\.93760/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Localização confirmada dentro da tolerância.');
  });

  it('SequenceLockView triggers noteAudio on musical piano and pointer-trace drag on 3x3 pattern', () => {
    const playSpy = vi.spyOn(noteAudio, 'playNote').mockReturnValue(true);
    const musical = getPuzzlePresetById('sequence-musical')!;
    if (musical.family !== 'sequence') throw new Error('Expected sequence preset');

    render(
      <SequenceLockView
        config={musical.config}
        adapter={musical.adapter}
        theme={defaultTheme}
        title="Piano"
      />,
    );

    for (const note of ['Dó4', 'Mi4', 'Sol4', 'Dó4']) {
      fireEvent.click(screen.getByRole('button', { name: `Tocar ${note}` }));
    }
    expect(playSpy).toHaveBeenCalledTimes(4);
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByText('Sequência correta confirmada.')).toBeVisible();

    cleanup();

    const pattern = getPuzzlePresetById('sequence-pattern')!;
    if (pattern.family !== 'sequence') throw new Error('Expected sequence preset');
    render(
      <SequenceLockView
        config={pattern.config}
        adapter={pattern.adapter}
        theme={defaultTheme}
        title="Pattern"
      />,
    );

    const grid = screen.getByRole('button', { name: '1' }).parentElement!;
    vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 300,
      right: 300,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const dispatchPointer = (type: string, clientX: number, clientY: number) => {
      act(() => {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
        Object.defineProperty(event, 'pointerId', { value: 1 });
        grid.dispatchEvent(event);
      });
    };

    dispatchPointer('pointerdown', 50, 50); // cell 1
    dispatchPointer('pointermove', 150, 150); // cell 5
    dispatchPointer('pointermove', 250, 250); // cell 9
    dispatchPointer('pointermove', 50, 250); // cell 7
    dispatchPointer('pointerup', 50, 250);
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));
    expect(screen.getByText('Sequência correta confirmada.')).toBeVisible();
  });
});
