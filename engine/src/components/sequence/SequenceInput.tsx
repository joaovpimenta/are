import * as stylex from '@stylexjs/stylex';
import { useCallback, useContext, useEffect, useRef, useState, type PointerEvent } from 'react';
import { beginGesture, isTapGesture, moveGesture, shouldCaptureAfterMove, type GestureState } from '../../input/gesture';
import { capturePointer, releasePointer } from '../../input/pointerCapture';
import { createSequenceState, transitionSequence } from '../../mechanisms/sequence';
import type { AreTheme } from '../../theme';
import { ActiveInstrument, Apparatus, Surface, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { pulse } from '../hardware/haptics';
import { capPosition, paperY, press, rack, stampX, type HeldStamp } from '../hardware/models/press';
import { sigilName } from '../hardware/models/sigils';

export { registrySymbols } from '../hardware/models/sigils';

type SequenceInputProps = {
  symbols: readonly string[];
  solution: readonly number[];
  theme: AreTheme;
  resetKey?: number;
  onChange?: (sequence: readonly number[]) => void;
  onSolved?: () => void;
  onError?: () => void;
};

const styles = stylex.create({
  box: { width: '100%', minWidth: 0 },
  tile: { width: '24%', height: '27.5%', borderRadius: '34%', touchAction: 'none',
    cursor: 'grab', ':active': { cursor: 'grabbing' } },
  used: { cursor: 'default', touchAction: 'pan-y' },
  status: { textAlign: 'center', fontSize: '1rem', color: 'var(--object-text)', margin: 0, fontWeight: 700, textWrap: 'balance' },
  custom: { fontFamily: 'Georgia, serif', fontSize: '5.8cqw', fontWeight: 800, lineHeight: 1, color: 'var(--object-accent)' },
});

type Grip = {
  index: number;
  gesture: GestureState;
  button: HTMLButtonElement;
  bounds: DOMRect;
};

function locate(grip: Grip, slots: number) {
  const { gesture, bounds } = grip;
  const x = 100*(gesture.clientX-bounds.left)/bounds.width;
  const y = 100*(gesture.clientY-bounds.top)/bounds.height;
  const cell = Math.floor((x-12.5)*slots/75);
  const slot = Math.abs(y-paperY) <= 10 && cell >= 0 && cell < slots ? cell : -1;
  return { x, y, slot };
}

export function SequenceInput({ symbols, solution, theme, resetKey = 0, onChange, onSolved, onError }: SequenceInputProps) {
  const sound = useFeedback();
  const active = useContext(ActiveInstrument);
  const reducedMotion = useReducedInstrumentMotion();
  const [state, setState] = useState(createSequenceState);
  const [striking, setStriking] = useState(-1);
  const [held, setHeld] = useState<HeldStamp | null>(null);
  const [missed, setMissed] = useState(false);
  const grip = useRef<Grip | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const solutionKey = solution.join(',');
  const slots = solution.length;
  const solved = state.status === 'solved';
  const error = state.status === 'error';

  const release = useCallback(() => {
    const current = grip.current;
    if (!current) return;
    grip.current = null;
    releasePointer(current.button,current.gesture.pointerId);
    setHeld(null);
  }, []);

  useEffect(() => {
    if (!active) return release();
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !grip.current) return;
      event.preventDefault();
      release();
    };
    window.addEventListener('keydown',escape);
    window.addEventListener('blur',release);
    return () => {
      window.removeEventListener('keydown',escape);
      window.removeEventListener('blur',release);
    };
  }, [active,release]);

  useEffect(() => {
    if (striking < 0) return;
    const timer = window.setTimeout(() => setStriking(-1),180);
    return () => window.clearTimeout(timer);
  }, [striking]);

  useEffect(() => {
    release();
    setState(createSequenceState());
    setStriking(-1);
    setMissed(false);
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, [resetKey, solutionKey, release]);

  const choose = (index: number, slot?: number) => {
    if (grip.current) return;
    const next = transitionSequence(state,{ type: 'SELECT', index, slot },solution);
    if (next === state) {
      if (slot !== undefined && slot >= 0 && slot !== state.selection.length) {
        setMissed(true);
        sound('reject', false, 'blocked');
      }
      return;
    }
    setMissed(false);
    if (!reducedMotion && sigilName(symbols[index])) setStriking(index);
    sound(next.status === 'error' ? 'reject' : 'stamp',next.status === 'solved');
    setState(next);
    onChange?.(next.selection);
    if (next.status === 'solved') onSolved?.();
    if (next.status === 'error') {
      onError?.();
      resetTimer.current = setTimeout(() => {
        const reset = transitionSequence(next,{ type: 'RESET' },solution);
        setState(reset);
        onChange?.(reset.selection);
        resetTimer.current = null;
      }, 900);
    }
  };

  const pickUp = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (!event.isPrimary || event.button !== 0 || grip.current || error || solved || state.selection.includes(index)) return;
    const button = event.currentTarget;
    const bounds = button.parentElement!.getBoundingClientRect();
    capturePointer(button,event.pointerId);
    grip.current = { index, button, bounds, gesture: beginGesture('drag',event) };
    setHeld({ index });
    setMissed(false);
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const current = grip.current;
    if (current?.gesture.pointerId !== event.pointerId) return;
    const before = current.gesture;
    current.gesture = moveGesture(before,event);
    // A tap is just the impression. Only a real drag lifts the seal.
    if (shouldCaptureAfterMove(before,current.gesture)) pulse('lift');
    if (isTapGesture(current.gesture)) return;
    setHeld({ index: current.index, point: locate(current,slots) });
  };

  const drop = (event: PointerEvent<HTMLButtonElement>) => {
    const current = grip.current;
    if (current?.gesture.pointerId !== event.pointerId) return;
    current.gesture = moveGesture(current.gesture,event);
    release();
    choose(current.index,isTapGesture(current.gesture) ? undefined : locate(current,slots).slot);
  };

  const cancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (grip.current?.gesture.pointerId === event.pointerId) release();
  };

  const statusLabel = solved ? 'Sequência correta.' : error ? 'Sequência incorreta. Tente outra vez.'
    : missed ? 'Solte o carimbo no círculo marcado.'
    : held?.point?.slot === state.selection.length ? 'Solte para carimbar.'
    : held?.point ? 'Leve ao círculo marcado.' : 'Use cada sinete uma só vez.';

  return <section {...stylex.props(styles.box)} aria-label="Entrada de sequência">
    <Apparatus label="Carimbos de madeira">{flat =>
      <Surface theme={theme} flat={flat} pieces={press(symbols.length,slots,state.selection,striking,symbols,held)}>
        {symbols.map((symbol,index) => {
          const order = state.selection.indexOf(index);
          const { x,y } = rack(index);
          const name = sigilName(symbol);
          const description = [name,order >= 0 ? 'Ordem ' + (order+1) : undefined].filter(Boolean).join('. ');
          return <button {...stylex.props(art.control,art.center,art.mark(x,y-5.2),styles.tile,(order>=0 || error || solved) && styles.used)}
            key={index} type="button" aria-label={'Símbolo ' + symbol + ', posição ' + (index+1)} aria-pressed={order>=0}
            aria-description={description || undefined} aria-disabled={order>=0 || error || solved} disabled={solved}
            onPointerDown={event => pickUp(event,index)} onPointerMove={move} onPointerUp={drop}
            onLostPointerCapture={cancel} onPointerCancel={cancel}
            onClick={event => { if (!event.detail) choose(index); }} />;
        })}
        {/* Preserve caller-defined lettering for symbols without a sculpted die. */}
        {symbols.map((symbol,index) => {
          if (sigilName(symbol)) return null;
          const { x,y } = capPosition(index,held,state.selection.length,slots);
          const slot = state.selection.indexOf(index);
          return <span key={index} aria-hidden="true">
            <span {...stylex.props(art.center,art.mark(x,y),styles.custom)}>{symbol}</span>
            {slot >= 0 && <span {...stylex.props(art.center,art.mark(stampX(slot,slots),paperY),styles.custom)}>{symbol}</span>}
          </span>;
        })}
      </Surface>}
    </Apparatus>
    <p {...stylex.props(styles.status)} aria-live="polite" aria-atomic="true">{statusLabel}
      <span {...stylex.props(art.hidden)}> {state.selection.map(index => sigilName(symbols[index]) ?? symbols[index]).join(', ')}</span>
    </p>
  </section>;
}
