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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 9 },
  tile: { position: 'relative', minHeight: 68, fontSize: 29, fontFamily: 'Georgia, serif', padding: 6 },
  order: { position: 'absolute', right: 8, bottom: 6, fontSize: 15, fontWeight: 700 },
  status: { textAlign: 'center', margin: 0, fontWeight: 700 },
});

export function SequenceInput({ symbols, solution, theme, resetKey = 0, onChange, onSolved, onError }: SequenceInputProps) {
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
      <div {...stylex.props(styles.grid)}>
        {symbols.map((symbol, index) => (
          <button
            {...stylex.props(book.plate, styles.tile, state.selection.includes(index) ? book.lit : undefined)}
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
      <p {...stylex.props(styles.status, state.status === 'solved' ? book.success : state.status === 'error' ? book.error : undefined)} aria-live="polite">
        {statusLabel}
      </p>
    </section>
  );
}
