import { book } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useState } from 'react';
import { createSwitchValues, matchesSwitchSolution, toggleSwitch } from '../../mechanisms/switches';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

type SwitchGroupProps = {
  labels?: readonly string[];
  solution: readonly boolean[];
  theme: AreTheme;
  resetKey?: number;
  onChange?: (values: readonly boolean[]) => void;
  onSolved?: () => void;
};

const styles = stylex.create({
  list: { display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 110px), 1fr))' },
  switch: { flexDirection: 'column', minHeight: 110, padding: 10, gap: 5 },
  lever: { display: 'flex', padding: 3, borderRadius: 18, width: 54, backgroundColor: 'var(--print-desk)', boxShadow: 'inset 0 1px 4px #11090288' },
  knob: { width: 22, height: 22, borderRadius: '50%', backgroundImage: 'radial-gradient(circle at 32% 25%, var(--print-light), var(--object-metal) 55%, var(--print-rule))', transition: 'transform var(--print-speed, 170ms) ease-out', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } },
  knobOn: { transform: 'translateX(26px)' },
});

export function SwitchGroup({ labels, solution, theme, resetKey = 0, onChange, onSolved }: SwitchGroupProps) {
  const [values, setValues] = useState(() => createSwitchValues(solution));
  const [solved, setSolved] = useState(false);
  const variables = toObjectThemeStyle(theme);
  const solutionKey = solution.map(Number).join(',');

  useEffect(() => {
    setValues(createSwitchValues(solution));
    setSolved(false);
  }, [resetKey, solutionKey]);

  const toggle = (index: number) => {
    if (solved) return;
    const next = toggleSwitch(values, index);
    setValues(next);
    onChange?.(next);

    if (matchesSwitchSolution(next, solution)) {
      setSolved(true);
      onSolved?.();
    }
  };

  return (
    <section {...stylex.props(book.paper, book.note)} style={variables} aria-label="Grupo de interruptores">
      <div {...stylex.props(book.line, book.rubric)}>
        <span>Interruptores</span>
        <span role="status">{solved ? 'Combinação correta.' : 'Ajuste a combinação.'}</span>
      </div>
      <div {...stylex.props(styles.list)}>
        {solution.map((value, index) => (
          <button
            {...stylex.props(book.plate, styles.switch, values[index] ? book.lit : undefined)}
            key={index}
            type="button"
            aria-label={`${labels?.[index] ?? `Interruptor ${index + 1}`}: ${values[index] ? 'ligado' : 'desligado'}`}
            aria-pressed={values[index]}
            disabled={solved}
            onClick={() => toggle(index)}
          >
            <span {...stylex.props(styles.lever)} aria-hidden="true">
              <span {...stylex.props(styles.knob, values[index] ? styles.knobOn : undefined)} />
            </span>
            {labels?.[index] ?? `SW-${index + 1}`}
            <span>{values[index] ? 'Ligado' : 'Desligado'}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
