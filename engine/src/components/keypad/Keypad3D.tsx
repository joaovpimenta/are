import * as stylex from '@stylexjs/stylex';
import { useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react';
import { Euler, Vector3 } from 'three';
import { capturePointer } from '../../input/pointerCapture';
import type { AreTheme } from '../../theme';
import { Surface, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { adder, adderKeys, keyFace, paperFeed } from '../hardware/models/adder';
import { azimuth, inclination } from '../hardware/software';
import { useStroke } from '../hardware/useStroke';

export type KeypadHandle = { press: (key: string) => void };

type Keypad3DProps = {
  ref?: Ref<KeypadHandle>;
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

// Project the tops of the keycaps with the same camera as both renderers.
const camera = new Euler(inclination, azimuth, 0);
const keys = adderKeys.map(({ label, x, y }) => {
  const face = new Vector3(x - 50, 50 - y, keyFace).applyEuler(camera);
  return { label, x: 50 + face.x, y: 50 - face.y };
});
const s = stylex.create({
  receipt: { position: 'absolute', top: '4.2%', left: '19.5%', width: '40%', height: '20%',
    textAlign: 'center', color: 'var(--print-ink)' },
  label: { display: 'block', lineHeight: '7cqw', fontSize: 'clamp(12px, 4cqw, 19px)', fontWeight: 800,
    textTransform: 'uppercase', letterSpacing: '.1em' },
  print: { display: 'block', color: 'inherit', fontFamily: 'Alegreya, Georgia, serif', fontSize: '10.8cqw', fontWeight: 800,
    fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: '.07em', width: '100%', height: '12cqw', lineHeight: '12cqw',
    minWidth: 0, textAlign: 'center', padding: 0, borderWidth: 0, backgroundColor: 'transparent', pointerEvents: 'auto',
    '::placeholder': { color: 'var(--print-disabled)', opacity: 1 },
    ':focus-visible': { outline: '2px solid var(--print-wine)' } },
  accepted: (feed: number) => ({ color: 'var(--print-success)', transform: 'translateY(-' + feed + 'cqw)' }),
  reject: { color: 'var(--print-wine)' },
  keyboard: { position: 'absolute', inset: 0 },
  key: { width: '21.5%', height: '16.5%', borderRadius: '28%' },
  cap: { fontSize: '7.3cqw', fontVariantNumeric: 'lining-nums', color: 'var(--print-ink)', lineHeight: 1 },
  clear: { color: 'var(--object-text)' },
  sink: { transform: 'translate(.22cqw, -.39cqw)' },
  lever: { position: 'absolute', left: '75.5%', top: '26%', width: '23%', height: '69.5%',
    cursor: 'grab', touchAction: 'none', borderRadius: '3cqw', ':active:not(:disabled)': { cursor: 'grabbing' } },
  stop: { position: 'absolute', top: '87.8%', transform: 'translateY(-50%)', width: '100%', color: 'var(--object-text)',
    fontSize: '5cqw', fontWeight: 800, lineHeight: 1, textAlign: 'center' },
  engaged: { color: 'var(--object-accent)' },
});

type Pull = { id: number; x: number; y: number; moved: boolean };

export function Keypad3D({ ref, value, status, theme, onDigit, onClear, onSubmit, onTextChange, reducedMotion, flat }: Keypad3DProps) {
  const stroke = useStroke<string>();
  const locked = status === 'solved';
  const instant = useReducedInstrumentMotion(reducedMotion);
  const sound = useFeedback();
  const grip = useRef<Pull | null>(null);
  const [pull, setPull] = useState<number>();
  const pressed = stroke.down === 'OK' ? keys.length : keys.findIndex(key => key.label === stroke.down);

  const press = (key: string) => {
    if (locked) return;
    if (stroke.down !== key) {
      stroke.press(key);
      stroke.release();
    }
    if (key === 'OK') onSubmit();
    else {
      if (key === 'C') onClear();
      else onDigit(key);
      if (onTextChange && key !== 'C') sound('key');
      if (onTextChange && key === 'C' && value) sound('paper', false, 'clear');
    }
  };
  useImperativeHandle(ref, () => ({ press }));

  const cancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (grip.current?.id !== event.pointerId) return;
    grip.current = null;
    setPull(undefined);
  };

  return <Surface theme={theme} flat={flat} reducedMotion={instant} pieces={adder(pressed, locked, pull ?? (instant ? 0 : undefined))}>
    <div {...stylex.props(s.receipt, !instant && art.fly, locked && s.accepted(paperFeed), status === 'error' && s.reject)}>
      <span {...stylex.props(s.label)}>{locked ? 'Conferido' : status === 'error' ? 'Recusado' : 'Registro'}</span>
      {onTextChange ? <input {...stylex.props(s.print)} inputMode="numeric" enterKeyHint="done" autoComplete="off"
        aria-label="Código numérico" value={value} disabled={locked}
        onKeyDown={e => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
          e.preventDefault();
          if (!e.repeat) press('OK');
        }} onChange={e => onTextChange(e.currentTarget.value.replace(/\D/g, ''))} placeholder="····" />
        : <output {...stylex.props(s.print)} aria-label="Código digitado">{value || '----'}</output>}
    </div>
    <div data-keypad {...stylex.props(s.keyboard)}>
      {keys.map(({ label, x, y }) => <button key={label} {...stylex.props(art.control, art.center, art.mark(x, y), s.key)}
        type="button" disabled={locked} data-digit={label === 'C' ? undefined : label}
        aria-label={label} aria-description={label === 'C' ? 'Limpar o código' : undefined}
        {...stroke.bind(label)} onClick={() => press(label)}>
        <span {...stylex.props(s.cap, label === 'C' && s.clear, stroke.down === label && s.sink)}>{label}</span>
      </button>)}
      <button type="button" {...stylex.props(art.control, s.lever)} disabled={locked}
        aria-label={onTextChange ? 'Validar' : 'OK'} aria-description="Puxe a alavanca para baixo ou toque para confirmar."
        aria-keyshortcuts="Enter Space"
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0 || locked) return;
          capturePointer(e.currentTarget, e.pointerId);
          grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={e => {
          const start = grip.current;
          if (start?.id !== e.pointerId || !e.buttons) return;
          const distance = e.clientY - start.y;
          if (!start.moved && Math.hypot(e.clientX - start.x, distance) < 8) return;
          start.moved = true;
          setPull(Math.max(0, Math.min(1, distance / (.54 * e.currentTarget.clientHeight))));
        }}
        onPointerUp={e => {
          const start = grip.current;
          if (start?.id !== e.pointerId) return;
          const distance = e.clientY - start.y;
          cancel(e);
          const tap = !start.moved && Math.hypot(e.clientX - start.x, distance) < 8;
          if (tap || distance >= Math.min(24, .1 * e.currentTarget.clientHeight)) press('OK');
        }}
        onPointerCancel={cancel} onLostPointerCapture={cancel}
        onKeyDown={e => { if (e.repeat && e.key === 'Enter') e.preventDefault(); }}
        onClick={e => {
          // Pointer releases already decided whether the stroke reached the stop.
          // Native keyboard and assistive activations arrive without a pointer.
          if (!e.detail) press('OK');
        }}>
        <span {...stylex.props(s.stop, (stroke.down === 'OK' || !!pull) && s.engaged)}>OK</span>
      </button>
    </div>
  </Surface>;
}
