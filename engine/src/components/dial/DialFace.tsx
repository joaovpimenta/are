import { ActiveInstrument } from '../hardware/Apparatus';
import * as stylex from '@stylexjs/stylex';
import { useContext, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { dialRotation, dialValueFromClockPoint, stepDialValue } from '../../mechanisms/dial';
import type { AreTheme } from '../../theme';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';

export type DialProps = {
  value: number;
  target?: number;
  min?: number;
  max?: number;
  theme: AreTheme;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
  digits?: readonly number[];
  open?: boolean;
  reducedMotion?: boolean;
  disabled?: boolean;
};

export function useDial(props: DialProps) {
  const { value, min = 0, max = 9, target = 7, onChange, onCommit, disabled } = props;
  const sound = useFeedback();
  const current = useRef(value);
  const reverse = useRef(false);
  useLayoutEffect(() => { current.current = value; }, [value]);

  function select(next: number, release = false) {
    if (disabled) return;
    const registering = release && onCommit;
    if (next !== current.current) {
      current.current = next;
      onChange(next);
      // On release the tumbler or bolt supplies the impact. Two vibrate()
      // calls on the same tick would cut off the first one.
      sound('tooth', !onCommit && next === target, registering ? false : undefined);
    }
    if (registering) registering(next);
  }

  function start(x: number, y: number) {
    const angle = -dialRotation(current.current, { min, max });
    reverse.current = x * Math.sin(angle) + y * Math.cos(angle) < -0.45
      && Math.abs(x * Math.cos(angle) - y * Math.sin(angle)) < 0.25;
  }

  function point(x: number, y: number, release = false) {
    if (disabled || Math.hypot(x, y) <= 0.13) return;
    const end = reverse.current ? -1 : 1;
    select(dialValueFromClockPoint(x * end, y * end, { min, max }), release);
  }

  function step(delta: number) {
    select(stepDialValue(current.current, delta, { min, max }));
  }
  return { ...props, min, max, target, select, step, start, point };
}
export type Movement = ReturnType<typeof useDial>;

const s = stylex.create({
  ring: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  notch: { width: '13%', aspectRatio: '1', minWidth: 41, minHeight: 41, borderRadius: '50%',
    color: 'var(--print-ink)', fontVariantNumeric: 'lining-nums tabular-nums', textShadow: '0 1px 1px #ffebb9',
    fontSize: '8.3cqw', paddingBottom: '.8%', ':focus-visible': { outline: '3px solid var(--print-ink)', outlineOffset: -2 } },
  selected: { color: 'var(--object-text)', textShadow: '0 1px 2px #380e00' },
  handle: { width: '42%', aspectRatio: '1', borderRadius: '50%', pointerEvents: 'auto', touchAction: 'none', cursor: 'grab', ':active': { cursor: 'grabbing' } },
  tumbler: { fontSize: '6.2cqw', fontWeight: 800, fontVariantNumeric: 'lining-nums', lineHeight: 1, color: 'var(--print-ink)' },
});

function Handle({ movement }: { movement: Movement }) {
  const pointer = useRef<number | null>(null);
  const read = (event: PointerEvent<HTMLDivElement>, phase: 'start' | 'move' | 'release') => {
    if (pointer.current !== event.pointerId || movement.disabled) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 2 / bounds.width - 1;
    const y = 1 - (event.clientY - bounds.top) * 2 / bounds.height;
    if (phase === 'start') movement.start(x,y);
    else movement.point(x,y,phase === 'release');
  };
  return <div {...stylex.props(s.handle, art.center, art.mark(49,50))} aria-hidden="true"
    onPointerDown={event => {
      if (movement.disabled || !event.isPrimary || event.button !== 0) return;
      pointer.current = event.pointerId;
      capturePointer(event.currentTarget, event.pointerId);
      read(event, 'start');
    }}
    onPointerMove={event => { if (event.buttons) read(event, 'move'); }}
    onPointerUp={event => { read(event, 'release'); pointer.current = null; }}
    onPointerCancel={() => { pointer.current = null; }}
    onLostPointerCapture={() => { pointer.current = null; }} />;
}

export function DialFace({ movement, flat }: { movement: Movement; flat: boolean }) {
  const { min, max, value, disabled, step, select, digits = [], open } = movement;
  const count = max - min + 1;
  const visible = useContext(ActiveInstrument);
  const ring = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!visible) return;
    function turn(event: KeyboardEvent) {
      const face = ring.current;
      if (!face || disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const onPage = event.target === document.body && document.querySelectorAll('[data-safe-dial]').length === 1;
      const inspecting = event.target instanceof HTMLDialogElement && event.target.contains(face);
      if (!onPage && !inspecting && !(event.target instanceof Node && face.contains(event.target))) return;
      const direction = ['ArrowUp', 'ArrowRight'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = stepDialValue(value, direction, { min, max });
      face.querySelectorAll('button')[next - min]?.focus({ preventScroll: true });
      select(next);
    }
    window.addEventListener('keydown', turn);
    return () => window.removeEventListener('keydown', turn);
  }, [visible, value, min, max, disabled, select]);

  return <div ref={ring} data-safe-dial="" {...stylex.props(s.ring)} role="group" aria-label="Segredo do cofre"
    onWheel={event => { if (event.deltaY) step(event.deltaY); }}>
    <output aria-label="Valor do disco" {...stylex.props(art.hidden)}>{String(value).padStart(2, '0')}</output>
    {open ? <span role="img" {...stylex.props(art.hidden)} aria-label="Cofre aberto. Uma chave de latão repousa sobre uma carta lacrada." /> : <>
      {flat && <Handle movement={movement} />}
      {Array.from({ length: count }, (_, i) => {
        const n = i + min;
        const angle = i * 2 * Math.PI / count;
        const active = n === value;
        return <button key={n} type="button" aria-label={'Girar para ' + n} aria-pressed={active} disabled={disabled}
          {...stylex.props(art.control, art.center, art.mark(48.65 + 28.1*Math.sin(angle),50.55 - 27.85*Math.cos(angle)), s.notch, active && s.selected)}
          onClick={() => select(n, true)}>{n}</button>;
      })}
      <div role="status" aria-label="Combinação registrada">
        {[-9,0,9].map((x,i) => <span key={x} {...stylex.props(art.center, art.mark(48.65+x,91.35),s.tumbler)}>{digits[i] ?? '·'}</span>)}
      </div>
    </>}
  </div>;
}
