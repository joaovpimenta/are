import { Picture } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { book } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import { createSequenceState, transitionSequence } from '../../mechanisms/sequence';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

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
  box: { width: 'min(100%, 440px)', marginInline: 'auto', position: 'relative', containerType: 'inline-size' },
  receipt: { position: 'absolute', inset: '6% 10% 64%', display: 'flex', justifyContent: 'center', alignItems: 'center',
    color: 'var(--print-wine)', fontSize: '10cqw', gap: '4%', fontWeight: 800 },
  blank: { fontSize: '5.4cqw', letterSpacing: '.08em', color: 'var(--print-ink)' },
  grid: { position: 'absolute', inset: '40% 8% 11%', display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', justifyItems: 'center', alignItems: 'center' },
  tile: { borderRadius: '50%', width: '19cqw', height: '19cqw', minWidth: 44, minHeight: 44, position: 'relative', fontSize: '10cqw', fontFamily: 'Georgia, serif',
    display: 'grid', placeItems: 'center', lineHeight: 1, padding: 0, borderWidth: 0, cursor: 'pointer', boxShadow: 'inset 0 0 0 1cqw #b38b49, inset 0 0 0 1.4cqw #fee7ac, 0 1cqw 0 #4c3015, 0 2cqw 2cqw #160d04aa',
    backgroundImage: 'radial-gradient(ellipse at 30% 20%,#9e4935,#511511 76%)', color: '#fff1cb', ':focus-visible': { outline: '3px solid var(--print-light)', outlineOffset: 2 } },
  pressed: { transform: 'translateY(5%)', color: 'var(--print-wine)', backgroundImage: 'radial-gradient(#fff1ca,#c08745)' },
  order: { position: 'absolute', top: 0, right: '-10%', padding: 2, borderRadius: '50%', width: '6.6cqw', backgroundColor: 'var(--print-light)', color: 'var(--print-wine)', fontSize: '5cqw' },
  status: { textAlign: 'center', margin: 0, fontWeight: 700 },
});

export function SequenceInput({ symbols, solution, theme, resetKey = 0, onChange, onSolved, onError }: SequenceInputProps) {
  const sound = useFeedback();
  const [state, setState] = useState(createSequenceState);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const variables = toObjectThemeStyle(theme);
  const solutionKey = solution.join(',');

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  useEffect(() => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = null;
    setState(createSequenceState());
  }, [resetKey, solutionKey]);

  const choose = (index: number) => {
    const next = transitionSequence(state, { type: 'SELECT', index }, solution);
    if (next === state) return;
    sound(next.status === 'error' ? 'reject' : 'stamp', next.status === 'solved');
    setState(next);
    onChange?.(next.selection);
    if (next.status === 'solved') {
      onSolved?.();
      return;
    }
    if (next.status === 'error') {
      onError?.();
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => {
        const reset = transitionSequence(next, { type: 'RESET' }, solution);
        setState(reset);
        onChange?.(reset.selection);
        resetTimer.current = null;
      }, 650);
    }
  };

  const statusLabel = state.status === 'solved' ? 'Sequência correta.' : state.status === 'error' ? 'Sequência incorreta. Tente outra vez.' : 'Escolha cada símbolo uma vez.';

  return (
    <section {...stylex.props(book.paper, book.note)} style={variables} aria-label="Entrada de sequência">
      <div {...stylex.props(book.line, book.rubric)}>
        <span>Sequência</span>
        <span>{state.selection.length}/{solution.length}</span>
      </div>
      <div {...stylex.props(styles.box)}>
        <Picture name="tray" size="base" />
        <div aria-hidden="true" {...stylex.props(styles.receipt)}>
          {state.selection.length ? state.selection.map(i => <span key={i}>{symbols[i]}</span>) : <span {...stylex.props(styles.blank)}>Matriz de selos</span>}
        </div>
      <div {...stylex.props(styles.grid)}>
        {symbols.map((symbol, index) => (
          <button
            {...stylex.props(styles.tile, state.selection.includes(index) ? styles.pressed : undefined)}
            key={`${symbol}-${index}`}
            type="button"
            aria-label={`Símbolo ${symbol}, posição ${index + 1}`}
            aria-pressed={state.selection.includes(index)}
            aria-description={state.selection.includes(index) ? `Ordem ${state.selection.indexOf(index) + 1}` : undefined}
            disabled={state.status === 'solved'}
            onClick={() => choose(index)}
          >
            {symbol}
            {state.selection.includes(index) && <span {...stylex.props(styles.order)}>{state.selection.indexOf(index) + 1}</span>}
          </button>
        ))}
      </div>
      </div>
      <p {...stylex.props(styles.status, state.status === 'solved' ? book.success : state.status === 'error' ? book.error : undefined)} aria-live="polite">
        {statusLabel}
      </p>
    </section>
  );
}
