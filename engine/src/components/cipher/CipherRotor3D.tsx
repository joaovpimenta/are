import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';
import type { AreTheme } from '../../theme';
import { capturePointer } from '../../input/pointerCapture';
import { Surface } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';

type CipherRotor3DProps = {
  values: readonly number[]; solution?: readonly number[]; theme: AreTheme;
  disabled?: boolean; flat?: boolean; onStep: (index: number, direction: number) => void;
};
const roll = stylex.keyframes({ from: { transform: 'translateY(-45%)', opacity: 0.45 }, to: { transform: 'translateY(0)', opacity: 1 } });
const reverse = stylex.keyframes({ from: { transform: 'translateY(45%)', opacity: 0.45 }, to: { transform: 'translateY(0)', opacity: 1 } });
const s = stylex.create({
  drums: { position: 'absolute', inset: '19% 7.7% 22.5% 8%', display: 'flex', pointerEvents: 'auto' },
  drum: { flex: 1, display: 'grid', gridTemplateRows: '1fr 1.2fr 1fr', justifyItems: 'center', color: 'var(--print-ink)', fontVariantNumeric: 'lining-nums tabular-nums', overflow: 'hidden', touchAction: 'none' },
  digit: { alignSelf: 'center', fontSize: '16cqw', fontWeight: 800, lineHeight: 1, textShadow: '0 1px 2px #fff7d7', pointerEvents: 'none' },
  spin: { display: 'block', animationName: roll, animationDuration: { default: 'var(--print-speed, 170ms)', '@media (prefers-reduced-motion: reduce)': '0s' }, animationTimingFunction: 'ease-out' },
  reverse: { animationName: reverse },
  neighbor: { width: '74%', fontSize: '9cqw', fontWeight: 650, color: '#573817', touchAction: 'none', textShadow: '0 1px 1px #f7e8c6' },
  flag: { textAlign: 'center', borderRadius: 3, padding: '0.5cqw 3cqw', fontSize: '4.3cqw', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em' },
});

export function CipherRotor3D({ values, solution, theme, disabled, onStep, flat }: CipherRotor3DProps) {
  const solved = solution && solution.length === values.length && values.every((v, i) => v === solution[i]);
  const locked = disabled || solved;
  const sound = useFeedback();
  const drag = useRef<{ id: number; y: number; moved: boolean } | null>(null);
  const last = useRef([0, 0]);
  const turn = (i: number, direction: number) => {
    if (locked) return;
    const next = (values[i] + direction + 10) % 10;
    last.current = [i, direction];
    sound('tooth', solution?.every((v, index) => v === (index === i ? next : values[index])));
    onStep(i, direction);
  };
  return <Surface theme={theme} name="wheels" flat={flat}
    parts={[4.2, 95.5].map(x => ({ x, y: 47.8, radius: 1.5, shape: 'lens', lit: solved }))}>
    <div {...stylex.props(s.drums)}>
      {values.map((value, i) => <div key={i} {...stylex.props(s.drum)}
        onPointerDown={e => {
          if (!e.isPrimary || locked) return;
          drag.current = { id: e.pointerId, y: e.clientY, moved: false };
          capturePointer(e.target, e.pointerId);
        }}
        onPointerMove={e => {
          const start = drag.current;
          if (!start || !e.buttons || e.pointerId !== start.id || Math.abs(e.clientY - start.y) < 20) return;
          turn(i, e.clientY > start.y ? 1 : -1);
          start.y = e.clientY;
          start.moved = true;
        }}
        onPointerCancel={() => { drag.current = null; }}
        onKeyDown={e => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            turn(i, e.key === 'ArrowUp' ? 1 : -1);
          }
        }}>
        {[1, 0, -1].map(direction => direction === 0
          ? <output key="value" {...stylex.props(s.digit)} aria-label={'Rotor ' + (i + 1)}>
            <span key={value} {...stylex.props(s.spin, last.current[0] === i && last.current[1] < 0 && s.reverse)}>{value}</span>
          </output>
          : <button key={direction} {...stylex.props(art.control, s.neighbor)} type="button" disabled={locked}
            aria-label={(direction === 1 ? 'Aumentar rotor ' : 'Diminuir rotor ') + (i + 1)}
            onClick={e => { if (!e.detail || !drag.current?.moved) turn(i, direction); drag.current = null; }}>
            {(value + direction + 10) % 10}
          </button>)}
      </div>)}
    </div>
    <span {...stylex.props(art.center, art.mark(50, 89), art.raised, s.flag)}>{solved ? 'Destravado' : 'Segredo'}</span>
  </Surface>;
}
