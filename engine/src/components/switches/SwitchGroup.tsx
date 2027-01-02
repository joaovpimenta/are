import { art } from '../hardware/Art';
import { Apparatus, Surface } from '../hardware/Apparatus';
import { exchange, position } from '../hardware/models/switchboard';
import { capturePointer } from '../../input/pointerCapture';
import { useFeedback } from '../hardware/feedback';
import { pulse } from '../hardware/haptics';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import { createSwitchValues, matchesSwitchSolution, toggleSwitch } from '../../mechanisms/switches';
import type { AreTheme } from '../../theme';

type SwitchGroupProps = {
  labels?: readonly string[];
  solution: readonly boolean[];
  theme: AreTheme;
  resetKey?: number;
  onChange?: (values: readonly boolean[]) => void;
  onSolved?: () => void;
};

const styles = stylex.create({
  box: { width: '100%', minWidth: 0 },
  cord: { width: '19.8%', height: '62%', touchAction: 'none', cursor: 'grab', ':active': { cursor: 'grabbing' } },
  title: { position: 'absolute', top: '3.4%', fontSize: '4.45cqw', color: 'var(--print-ink)' },
});

export function SwitchGroup({ labels, solution, theme, resetKey = 0, onChange, onSolved }: SwitchGroupProps) {
  const sound = useFeedback();
  const [values, setValues] = useState(() => createSwitchValues(solution));
  const [solved, setSolved] = useState(false);
  const pointer = useRef<{ id: number; start: number; moved: boolean; lifted: boolean } | null>(null);
  const [drag, setDrag] = useState<{ i: number; y: number } | null>(null);
  const ends = values.map((v,i) => drag?.i === i ? drag.y : v ? 31 : 56);
  const solutionKey = solution.map(Number).join(',');

  useEffect(() => {
    pointer.current = null;
    setDrag(null);
    setValues(createSwitchValues(solution));
    setSolved(false);
  }, [resetKey, solutionKey]);

  const toggle = (index: number) => {
    if (solved) return;
    const next = toggleSwitch(values, index);
    const completed = matchesSwitchSolution(next, solution);
    sound('lever', completed, completed ? 'success' : next[index] ? 'seat' : 'release');
    setValues(next);
    onChange?.(next);

    if (completed) {
      setSolved(true);
      onSolved?.();
    }
  };

  return <section {...stylex.props(styles.box)} aria-label="Grupo de interruptores">
    <Apparatus label="Central telefônica 3D">{flat =>
      <Surface pieces={exchange(ends)} flat={flat} theme={theme}>
        {values.map((plugged,i) => {
          const name = labels?.[i] ?? 'Linha ' + (i+1);
          return <button type="button" key={i} disabled={solved}
            {...stylex.props(art.control, art.center, art.mark(position(i,values.length),45.6), styles.cord)}
            aria-label={name + ': ' + (plugged ? 'ligado' : 'desligado')} aria-pressed={plugged}
            onPointerDown={e => {
              if (solved || !e.isPrimary || e.button !== 0) return;
              capturePointer(e.currentTarget,e.pointerId);
              pointer.current = { id: e.pointerId, start: e.clientY, moved: false, lifted: false };
            }}
            onPointerMove={e => {
              const held = pointer.current;
              if (solved || held?.id !== e.pointerId || !e.buttons) return;
              const delta = e.clientY - held.start;
              if (!held.moved && Math.abs(delta) < 6) return;
              if (!held.lifted && (plugged ? delta : -delta) >= 6) {
                held.lifted = true;
                pulse('lift');
              }
              held.moved = true;
              const y = (plugged ? 31 : 56) + 62*delta/e.currentTarget.clientHeight;
              setDrag({ i, y: Math.max(31, Math.min(56,y)) });
            }}
            onPointerUp={e => {
              if (pointer.current?.id !== e.pointerId) return;
              if (drag?.i === i && (drag.y < 43.5) !== plugged) toggle(i);
              setDrag(null);
            }}
            onPointerCancel={() => { setDrag(null); pointer.current = null; }}
            onLostPointerCapture={() => setDrag(null)}
            onClick={e => { if (!e.detail || !pointer.current?.moved) toggle(i); pointer.current = null; }}>
            <span {...stylex.props(styles.title)}>{name}</span>
          </button>;
        })}
        <span {...stylex.props(art.hidden)} role="status">{solved ? 'Combinação correta.' : 'Ajuste a combinação.'}</span>
      </Surface>}
    </Apparatus>
  </section>;
}
