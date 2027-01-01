import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import type { AreTheme } from '../../theme';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import { useFeedback } from '../hardware/feedback';

type Keypad3DProps = {
  value: string;
  status: 'idle' | 'typing' | 'error' | 'solved';
  theme: AreTheme;
  onDigit: (digit: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  onTextChange?: (value: string) => void;
  reducedMotion?: boolean;
  flat?: boolean;
};

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
const s = stylex.create({
  receipt: { position: 'absolute', top: '1%', left: '19%', width: '62%', height: '25%', display: 'grid', alignContent: 'center', justifyItems: 'center', color: 'var(--print-ink)' },
  print: { color: 'inherit', fontFamily: 'Alegreya, Georgia, serif', fontSize: '11cqw', fontWeight: 800,
    fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: '.1em', width: '100%', minHeight: 36, lineHeight: 1, textAlign: 'center',
    padding: 0, borderWidth: 0, backgroundColor: 'transparent', pointerEvents: 'auto', ':focus-visible': { outline: '2px solid var(--print-wine)' } },
  label: { fontSize: 'clamp(12px, 4cqw, 19px)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.1em' },
  accepted: { color: 'var(--print-success)', transform: 'rotate(-4deg)' },
  reject: { color: 'var(--print-wine)' },
  keyboard: { position: 'absolute', left: '6%', top: '38%', width: '82%', height: '54%', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gridTemplateRows: 'repeat(3,1fr)' },
  cap: { width: '14.5cqw', height: '14.5cqw', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '7cqw',
    fontVariantNumeric: 'lining-nums', paddingBottom: '4%', backgroundImage: 'radial-gradient(ellipse at 40% 20%, #fff9df, #eed69a 82%, #a66d28)' },
  return: { backgroundImage: 'linear-gradient(#963b22,#571b12)', color: 'var(--object-text)', fontSize: '5cqw' },
  sink: { transform: 'translateY(5%)', filter: 'brightness(.8)' },
});

export function Keypad3D({ value, status, theme, onDigit, onClear, onSubmit, onTextChange, reducedMotion, flat }: Keypad3DProps) {
  const [down, setDown] = useState('');
  const locked = status === 'solved';
  const sound = useFeedback();
  const parts = keys.map((k, i) => ({ x: 16.25 + (i % 4) * 20.5, y: 48.25 + Math.floor(i / 4) * 18,
    radius: down === k ? 7.35 : 7.9, shape: 'key' as const, lit: locked }));
  return <Surface theme={theme} flat={flat} name="adder" parts={parts}>
    <div {...stylex.props(s.receipt, locked && s.accepted, status === 'error' && s.reject)}>
      <span {...stylex.props(s.label)}>{locked ? 'Conferido' : status === 'error' ? 'Recusado' : 'Registro'}</span>
      {onTextChange ? <input {...stylex.props(s.print)} inputMode="numeric" aria-label="Código numérico" value={value} disabled={locked}
        onKeyDown={e => { if (e.key === 'Enter') onSubmit(); }} onChange={e => onTextChange(e.currentTarget.value.replace(/\D/g, ''))} placeholder="····" />
        : <output {...stylex.props(s.print)} aria-label="Código digitado">{value || '----'}</output>}
    </div>
    <div data-keypad {...stylex.props(s.keyboard)}>
      {keys.map(k => <button key={k} {...stylex.props(art.control)} type="button" disabled={locked}
        aria-label={onTextChange && k === 'OK' ? 'Validar' : k}
        onPointerDown={() => setDown(k)} onPointerUp={() => setDown('')} onPointerLeave={() => setDown('')} onPointerCancel={() => setDown('')}
        onClick={() => {
          if (k === 'OK') onSubmit();
          else if (k === 'C') onClear();
          else onDigit(k);
          if (onTextChange && k !== 'OK') sound(k === 'C' ? 'paper' : 'key');
        }}>
        <span {...stylex.props(art.raised, s.cap, !reducedMotion && art.fly, (k === 'C' || k === 'OK') && s.return, down === k && s.sink)}>{k}</span>
      </button>)}
    </div>
  </Surface>;
}
