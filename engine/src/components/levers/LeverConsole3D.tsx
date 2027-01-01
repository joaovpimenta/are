import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';
import type { AreTheme } from '../../theme';
import { capturePointer } from '../../input/pointerCapture';
import { matchesSwitchSolution, toggleSwitch } from '../../mechanisms/switches';
import { Surface } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { power, position, throwAngle } from '../hardware/models/switchboard';
import { useFeedback } from '../hardware/feedback';

type LeverConsole3DProps = {
  values: readonly boolean[]; labels?: readonly string[]; solution?: readonly boolean[];
  theme: AreTheme; flat?: boolean; reducedMotion?: boolean; disabled?: boolean; onToggle: (index: number) => void;
};
const s = stylex.create({
  lever: { width: '19.5%', height: '69%', touchAction: 'none', fontSize: '5.5cqw', cursor: 'grab', ':active': { cursor: 'grabbing' } },
  label: { position: 'absolute', bottom: '-5.7%', fontSize: '5.46cqw', lineHeight: 1.1, color: 'var(--print-ink)' },
});
export function LeverConsole3D({ values, labels = ['N', 'E', 'S', 'W'], solution, theme, reducedMotion, disabled, flat, onToggle }: LeverConsole3DProps) {
  const solved = solution && matchesSwitchSolution(values, solution);
  const sound = useFeedback();
  const start = useRef<{ id: number; y: number; dragged: boolean } | null>(null);
  const [drag, setDrag] = useState<{ index: number; angle: number } | null>(null);
  const angles = values.map((v,i) => i === drag?.index ? drag.angle : v ? 0 : throwAngle);
  const toggle = (i: number) => {
    if (disabled || solved) return;
    const closesCircuit = solution && matchesSwitchSolution(toggleSwitch(values, i), solution);
    // The blade clicks into the jaws more firmly than it pulls free.
    sound('lever', closesCircuit, closesCircuit ? 'success' : values[i] ? 'release' : 'lever');
    onToggle(i);
  };
  return <Surface pieces={power(angles,drag?.index)} theme={theme} flat={flat} reducedMotion={reducedMotion}>
    {values.map((value, i) => <button key={i} {...stylex.props(art.control, art.center, art.mark(position(i,values.length),48), s.lever)}
      type="button" aria-pressed={value} disabled={disabled || solved}
      aria-label={'Alavanca ' + labels[i] + ': ' + (value ? 'ligada' : 'desligada')}
      onPointerDown={e => {
        if (disabled || solved || !e.isPrimary || e.button !== 0) return;
        capturePointer(e.currentTarget, e.pointerId);
        start.current = { id: e.pointerId, y: e.clientY, dragged: false };
      }}
      onPointerMove={e => {
        const move = start.current;
        if (!move || !e.buttons || move.id !== e.pointerId) return;
        const distance = e.clientY - move.y;
        if (!move.dragged && Math.abs(distance) < 8) return;
        move.dragged = true;
        const progress = (value ? 0 : 1) + distance / (.64 * e.currentTarget.clientHeight);
        setDrag({ index: i, angle: Math.max(0,Math.min(1,progress))*throwAngle });
      }}
      onPointerUp={e => {
        const move = start.current;
        if (move?.id !== e.pointerId) return;
        setDrag(null);
        if (move.dragged && (value ? e.clientY-move.y > 14 : move.y-e.clientY > 14)) toggle(i);
      }}
      onLostPointerCapture={() => setDrag(null)}
      onPointerCancel={() => { start.current = null; setDrag(null); }}
      onClick={e => { if (!e.detail || !start.current?.dragged) toggle(i); start.current = null; }}>
      <span {...stylex.props(s.label)}>{labels[i]}</span>
    </button>)}
  </Surface>;
}
