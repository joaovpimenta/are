import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';
import type { AreTheme } from '../../theme';
import { capturePointer } from '../../input/pointerCapture';
import { Surface } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';

type LeverConsole3DProps = {
  values: readonly boolean[]; labels?: readonly string[]; solution?: readonly boolean[];
  theme: AreTheme; flat?: boolean; reducedMotion?: boolean; disabled?: boolean; onToggle: (index: number) => void;
};
const s = stylex.create({
  lever: { width: '19.5%', height: '78%', touchAction: 'none', fontSize: '5.5cqw', cursor: 'grab', ':active': { cursor: 'grabbing' } },
  rod: { position: 'absolute', top: '42%', height: '29%', width: '20%', borderRadius: 8, transformOrigin: '50% 0',
    backgroundImage: 'linear-gradient(to right, #311b0a, #b88b50 18%, #ffefb7 42%, #71502b 75%, #251207)',
    boxShadow: '2px 4px 4px #180c08aa' },
  up: { transform: 'scaleY(-1)' },
  axle: { position: 'absolute', top: '36%', width: '46%', aspectRatio: '1', borderRadius: '50%' },
  grip: { position: 'absolute', top: '62%', borderRadius: '50%', width: '74%', aspectRatio: '1',
    backgroundImage: 'radial-gradient(circle at 37% 20%, #ffdfbb, #bf472a 12%, #7a1b15 43%, #250b05 77%, #9a5b32)',
    boxShadow: '0 6px 6px #120600a8, inset 0 -2px 2px #f6b35977' },
  on: { transform: 'translateY(-292%)', backgroundImage: 'radial-gradient(circle at 37% 20%, #fffde6, #629c78 12%, #154b3b 43%, #07190c 77%, #b5943b)' },
  label: { position: 'absolute', bottom: '1%', fontSize: '5.4cqw', lineHeight: 1.1, textShadow: '0 1px #fff3ba', color: 'var(--print-ink)' },
  lamp: { width: '4.2cqw', aspectRatio: '1', borderRadius: '50%', backgroundColor: 'var(--object-success)', boxShadow: '0 1px 6px #ffee91' },
});
export function LeverConsole3D({ values, labels = ['N', 'E', 'S', 'W'], solution, theme, reducedMotion, disabled, flat, onToggle }: LeverConsole3DProps) {
  const solved = solution && values.length === solution.length && values.every((v, i) => v === solution[i]);
  const sound = useFeedback();
  const start = useRef<{ id: number; y: number; dragged: boolean } | null>(null);
  const x = (i: number) => 11.2 + 78.2 * (i + 0.5) / values.length;
  const toggle = (i: number) => {
    if (disabled || solved) return;
    sound('lever', solution?.every((v, n) => v === (i === n ? !values[n] : values[n])));
    onToggle(i);
  };
  return <Surface name="rails" theme={theme} flat={flat}
    parts={values.map((lit, i) => ({ x: x(i), y: 11, radius: 2.25, lit, shape: 'lens' }))}>
    {values.map((value, i) => <button key={i} {...stylex.props(art.control, art.center, art.mark(x(i), 48), s.lever)}
      type="button" aria-pressed={value} disabled={disabled || solved}
      aria-label={'Alavanca ' + labels[i] + ': ' + (value ? 'ligada' : 'desligada')}
      onPointerDown={e => {
        if (!e.isPrimary) return;
        capturePointer(e.currentTarget, e.pointerId);
        start.current = { id: e.pointerId, y: e.clientY, dragged: false };
      }}
      onPointerMove={e => {
        const drag = start.current;
        if (!drag || drag.dragged || !e.buttons || drag.id !== e.pointerId || Math.abs(e.clientY - drag.y) < 15) return;
        drag.dragged = true;
        if ((e.clientY < drag.y) !== value) toggle(i);
      }}
      onPointerCancel={() => { start.current = null; }}
      onClick={e => { if (!e.detail || !start.current?.dragged) toggle(i); start.current = null; }}>
      {flat && value && <span {...stylex.props(s.lamp, art.center, art.mark(50, 3))} />}
      <span {...stylex.props(s.rod, !reducedMotion && art.fly, value && s.up)} />
      <span {...stylex.props(art.raised, s.axle)} />
      <span {...stylex.props(s.grip, !reducedMotion && art.fly, value && s.on)} />
      <span {...stylex.props(s.label)}>{labels[i]}</span>
    </button>)}
  </Surface>;
}
