import * as stylex from '@stylexjs/stylex';
import { useContext, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { AreTheme } from '../../theme';
import { nearestDialAngle } from '../../mechanisms/dial';
import { ActiveInstrument, Surface } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { makeRadio, radio, radioKnob } from '../hardware/models/radio';
import { useFeedback } from '../hardware/feedback';
import { capturePointer, releasePointer } from '../../input/pointerCapture';

type Tuner3DProps = {
  value: number; target?: number; frequencyLabel?: string; min?: number; max?: number;
  theme: AreTheme; reducedMotion?: boolean; disabled?: boolean; onChange: (value: number) => void;
  onTuned?: () => void; flat?: boolean;
};

const s = stylex.create({
  knob: { width: '32%', aspectRatio: '1', pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', borderRadius: '50%',
    ':has(:focus-visible)': { outline: '3px solid var(--object-text)', outlineOffset: 3 },
    ':active': { cursor: 'grabbing' } },
  locked: { cursor: 'default', touchAction: 'pan-y' },
  range: { position: 'absolute', margin: 0, inset: 0, width: '100%', height: '100%', opacity: 0, pointerEvents: 'none' },
});

type Turn = { id: number; angle: number; value: number; moved: boolean; x: number; y: number; lastTick?: number };
function bearing(e: PointerEvent<HTMLDivElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - .5;
  const y = (e.clientY - box.top) / box.height - .5;
  if (Math.hypot(x, y) < .09) return null;
  return Math.atan2(x,-y);
}

export function Tuner3D({ value, target = 73, frequencyLabel = 'Frequência', min = 0, max = 99,
  theme, disabled, onChange, onTuned, flat, reducedMotion }: Tuner3DProps) {
  const visible = useContext(ActiveInstrument);
  const sound = useFeedback();
  const drag = useRef<Turn | null>(null);
  const operated = useRef(false);
  const knob = useRef<HTMLInputElement>(null);
  const [held, setHeld] = useState(false);
  const latest = useRef(onTuned);
  useEffect(() => { latest.current = onTuned; }, [onTuned]);
  const span = max - min;
  const fraction = (value - min) / span;
  const receiver = useMemo(() => min === 0 && max === 99 ? radio : makeRadio(min, max), [min, max]);
  const clamp = (n: number) => Math.min(max, Math.max(min,n));
  const select = (next: number) => {
    const rounded = Math.round(clamp(next));
    if (disabled || rounded === value) return;
    operated.current = true;
    const turn = drag.current;
    const onBand = Math.abs(rounded - target) <= 1;
    const entering = onBand && Math.abs(value - target) > 1;
    // The knob has a soft notch every five divisions. A quick sweep should
    // leave space between taps, even if several graduations pass in a frame.
    const now = performance.now();
    const tick = !turn?.moved || turn.lastTick === undefined ||
      (now - turn.lastTick >= 45 && Math.floor((rounded-min)/5) !== Math.floor((value-min)/5));
    const cue = entering ? 'band' : tick && !(turn?.moved && onBand) ? 'radio' : false;
    if (turn && cue) turn.lastTick = now;
    sound('radio', false, cue);
    onChange(rounded);
  };
  // Sampling a station during a sweep, or pausing with the knob held,
  // must not open the receiver. The whole interval must be uninterrupted.
  useEffect(() => {
    if (!visible || disabled) operated.current = false;
    if (!visible || disabled || held || Math.abs(value-target) > 1) return;
    let timer: number;
    function listen() {
      window.clearTimeout(timer);
      if (document.hidden) { operated.current = false; return; }
      timer = window.setTimeout(() => {
        if (!drag.current && latest.current) {
          if (operated.current) sound('radio', true);
          operated.current = false;
          latest.current();
        }
      }, 1000);
    }
    listen();
    document.addEventListener('visibilitychange', listen);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange',listen); };
  }, [visible, disabled, held, target, value, sound]);
  const cancel = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    if (e.type !== 'pointerup') operated.current = false;
    drag.current = null;
    setHeld(false);
    releasePointer(e.currentTarget, e.pointerId);
  };

  return <Surface theme={theme} pieces={receiver(fraction)} flat={flat} reducedMotion={reducedMotion}>
    <div {...stylex.props(art.center, art.mark(radioKnob.x-1.25, radioKnob.y+2), s.knob, disabled && s.locked)}
      onPointerDown={e => {
        if (disabled || !e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        knob.current?.focus({ preventScroll: true });
        capturePointer(e.currentTarget, e.pointerId);
        drag.current = { id: e.pointerId, angle: bearing(e) ?? (fraction-.5)*radioKnob.sweep, value, moved: false, x: e.clientX, y: e.clientY };
        setHeld(true);
      }}
      onPointerMove={e => {
        const turn = drag.current;
        if (disabled || turn?.id !== e.pointerId || !e.buttons) return;
        const next = bearing(e);
        if (next === null || (!turn.moved && Math.hypot(e.clientX-turn.x,e.clientY-turn.y) < 3)) return;
        const delta = nearestDialAngle(turn.angle,next) - turn.angle;
        turn.value = clamp(turn.value + span * delta / radioKnob.sweep);
        turn.angle = next;
        turn.moved = true;
        select(turn.value);
      }}
      onPointerUp={e => {
        const turn = drag.current;
        if (turn?.id !== e.pointerId) return;
        const at = bearing(e);
        // Tapping a graduation on the same bezel gives a non-drag alternative.
        if (!turn.moved && at !== null) select(min + span * (.5 + at / radioKnob.sweep));
        cancel(e);
      }}
      onPointerCancel={cancel} onLostPointerCapture={cancel}>
      <input {...stylex.props(s.range)} ref={knob} aria-label={frequencyLabel} type="range" min={min} max={max} value={value}
        disabled={disabled} aria-valuetext={'Banda ' + value} onChange={e => select(Number(e.currentTarget.value))}
        onKeyDown={e => { if (/^(Arrow|Page|Home|End)/.test(e.key)) setHeld(true); }}
        onKeyUp={() => setHeld(false)} onBlur={() => { if (!drag.current) setHeld(false); }} />
    </div>
    <output {...stylex.props(art.hidden)} aria-label="Frequência atual">{String(value).padStart(2, '0')}</output>
  </Surface>;
}
