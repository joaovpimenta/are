import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';
import type { AreTheme } from '../../theme';
import { stepDialValue } from '../../mechanisms/dial';
import { Surface } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { capturePointer } from '../../input/pointerCapture';

type Tuner3DProps = {
  value: number; target?: number; frequencyLabel?: string; min?: number; max?: number;
  theme: AreTheme; reducedMotion?: boolean; disabled?: boolean; onChange: (value: number) => void; flat?: boolean;
};

const s = stylex.create({
  scale: { position: 'absolute', left: '7%', top: '53.8%', width: '86%', height: '16%', display: 'grid', alignItems: 'end' },
  ticks: { display: 'flex', justifyContent: 'space-between', paddingBottom: '1%', fontSize: '5.1cqw', fontWeight: 750, color: 'var(--print-ink)', fontVariantNumeric: 'lining-nums' },
  needle: { position: 'absolute', width: '1.1%', height: '97%', backgroundColor: 'var(--print-wine)', boxShadow: '1px 1px 2px #32180588' },
  input: { position: 'absolute', inset: 0, margin: 0, width: '100%', height: '100%', minHeight: 44, opacity: 0.001, pointerEvents: 'auto', cursor: 'ew-resize', touchAction: 'pan-y' },
  focus: { ':focus-within': { outline: '3px solid var(--print-wine)', outlineOffset: -1 } },
  pointer: (degrees: number) => ({ position: 'absolute', width: '6%', height: '16%', top: '7%', borderRadius: 4,
    backgroundColor: '#ffe1a1', boxShadow: '0 1px 2px #230700', transformOrigin: '50% 269%', transform: 'rotate(' + degrees + 'deg)' }),
  knob: { touchAction: 'none', borderRadius: '50%', width: '22%', aspectRatio: '1', color: 'var(--print-ink)', fontSize: '7cqw', textShadow: '0 1px #ffc' },
  label: { position: 'absolute', top: '73%', left: '33%', width: '34%', textAlign: 'center', color: 'var(--object-text)', fontSize: '4.2cqw', letterSpacing: '.05em', textShadow: '0 1px 3px #000' },
  reading: { fontSize: '7.5cqw', fontVariantNumeric: 'lining-nums tabular-nums', fontWeight: 800, lineHeight: 1, padding: '0.4cqw 2.1cqw', backgroundColor: 'var(--object-surface)', color: 'var(--object-text)', boxShadow: 'inset 0 0 0 2px var(--object-metal)', borderRadius: 4 },
  lamp: { position: 'absolute', width: '8%', aspectRatio: '1', borderRadius: '50%', backgroundColor: 'var(--object-success)', boxShadow: '0 0 12px var(--object-success)' },
});

export function Tuner3D({ value, target = 73, frequencyLabel = 'Frequência', min = 0, max = 99, theme, disabled, onChange, flat, reducedMotion }: Tuner3DProps) {
  const sound = useFeedback();
  const drag = useRef<{ id: number; y: number; moved: boolean } | null>(null);
  const solved = value === target;
  const position = (value - min) / (max - min);
  const select = (next: number) => {
    if (disabled || next === value) return;
    sound('radio', next === target);
    onChange(next);
  };
  const step = (direction: number) => select(stepDialValue(value, direction, { min, max }));
  return <Surface theme={theme} name="radio" flat={flat}
    parts={[{ x: 50, y: 84.4, radius: 4.3, lit: solved, shape: 'lens' }, { x: 10 + position * 80, y: 56, radius: 1.65, shape: 'pin' }]}>
    <div {...stylex.props(s.scale, s.focus)}>
      <div {...stylex.props(s.ticks)}>{Array.from({ length: 6 }, (_, i) => <span key={i}>{i === 5 ? max : min + Math.round((max - min + 1) * i / 5)}</span>)}</div>
      <div {...stylex.props(s.needle, art.mark(3 + position * 93, 0))} />
      <input type="range" {...stylex.props(s.input)} aria-label={frequencyLabel} min={min} max={max} value={value} disabled={disabled}
        onChange={e => select(Number(e.currentTarget.value))} />
    </div>
    {[-1, 1].map(dir => <button type="button" disabled={disabled} key={dir}
      {...stylex.props(art.control, art.center, art.mark(dir < 0 ? 17.2 : 82.4, 84.2), s.knob)}
      aria-label={dir < 0 ? 'Diminuir frequência' : 'Aumentar frequência'}
      onKeyDown={e => {
        if (e.key.startsWith('Arrow')) {
          e.preventDefault();
          e.stopPropagation();
          step(e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1);
        }
      }}
      onPointerDown={e => { drag.current = { id: e.pointerId, y: e.clientY, moved: false }; capturePointer(e.currentTarget, e.pointerId); }}
      onPointerMove={e => {
        const start = drag.current;
        if (!start || e.pointerId !== start.id || !e.buttons || Math.abs(e.clientY - start.y) < 9) return;
        step(e.clientY < start.y ? 1 : -1);
        start.y = e.clientY;
        start.moved = true;
      }}
      onPointerCancel={() => { drag.current = null; }}
      onClick={e => { if (!e.detail || !drag.current?.moved) step(dir); drag.current = null; }}>
      <span {...stylex.props(s.pointer(position * 300 - 150), !reducedMotion && art.fly)} />
      {dir < 0 ? '−' : '+'}</button>)}
    <strong {...stylex.props(s.label)}>{solved ? 'SINTONIZADO' : 'BANDA'}</strong>
    {flat && solved && <span {...stylex.props(s.lamp, art.center, art.mark(50, 84.4))} />}
    <output aria-label="Frequência atual" {...stylex.props(art.center, art.mark(50, 38), s.reading)}>{String(value).padStart(2, '0')}</output>
  </Surface>;
}
