import { Picture } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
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
  box: { width: 'min(100%, 418px)', position: 'relative', marginInline: 'auto', containerType: 'inline-size' },
  list: { position: 'absolute', inset: '13% 10%', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4%' },
  switch: { display: 'grid', justifyItems: 'center', alignContent: 'center', backgroundColor: '#1c1713', gap: '1.8cqw',
    boxShadow: 'inset 0 0 0 1px #c38a3e, inset 0 0 0 4px #352b1e,0 2px 6px #100602cc', fontSize: '4.5cqw', lineHeight: 1.1, color: '#ffe2a6' },
  lever: { display: 'grid', placeItems: 'center', width: '21cqw', aspectRatio: '1', borderRadius: '50%', color: '#ffada0',
    backgroundImage: 'radial-gradient(#24150f,#35150f 45%,#170e08 54%,#c89039 57%,#ffda88 65%,#603414 70%)' },
  knob: { width: '5cqw', height: '13cqw', borderRadius: '40%', backgroundImage: 'linear-gradient(90deg,#794920,#ffdb86 50%,#a25720)',
    transform: 'rotate(-46deg)', boxShadow: '0 2px 3px #000b', transition: { default: 'transform var(--print-speed, 150ms) ease-out', '@media (prefers-reduced-motion: reduce)': 'none' } },
  knobOn: { transform: 'rotate(46deg)' },
  light: { backgroundImage: 'radial-gradient(#63d59a,#17573e 45%,#170e08 54%,#c89039 57%,#ffda88 65%,#603414 70%)', boxShadow: '0 0 9px #ffffbf' },
});

export function SwitchGroup({ labels, solution, theme, resetKey = 0, onChange, onSolved }: SwitchGroupProps) {
  const sound = useFeedback();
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
    sound('lever', matchesSwitchSolution(next, solution));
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
      <div {...stylex.props(styles.box)}>
      <Picture name="rails" size="base" />
      <div {...stylex.props(styles.list)}>
        {solution.map((value, index) => (
          <button
            {...stylex.props(book.plate, styles.switch)}
            key={index}
            type="button"
            aria-label={`${labels?.[index] ?? `Interruptor ${index + 1}`}: ${values[index] ? 'ligado' : 'desligado'}`}
            aria-pressed={values[index]}
            disabled={solved}
            onClick={() => toggle(index)}
          >
            <span {...stylex.props(styles.lever, values[index] && styles.light)} aria-hidden="true">
              <span {...stylex.props(styles.knob, values[index] ? styles.knobOn : undefined)} />
            </span>
            {labels?.[index] ?? `SW-${index + 1}`}

          </button>
        ))}
      </div>
      </div>
    </section>
  );
}
