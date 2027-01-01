import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { dialRotation, dialValueFromClockPoint, nearestDialAngle, stepDialValue } from '../../mechanisms/dial';
import { toObjectThemeStyle, type AreTheme } from '../../theme';
import { dialFeedback } from './dialFeedback';

export const door = new URL('./safe.webp', import.meta.url).href;
export const grip = new URL('./grip.webp', import.meta.url).href;

export type DialProps = {
  value: number;
  target?: number;
  min?: number;
  max?: number;
  theme: AreTheme;
  onChange: (value: number) => void;
  reducedMotion?: boolean;
  disabled?: boolean;
};

export function useDial(props: DialProps) {
  const { value, min = 0, max = 9, target = 7, onChange, disabled } = props;
  const [sound] = useState(dialFeedback);
  const current = useRef(value);
  useEffect(() => { current.current = value; }, [value]);
  useEffect(() => () => sound.close(), [sound]);

  function select(next: number) {
    if (disabled || next === current.current) return;
    current.current = next;
    onChange(next);
    sound.click(next === target);
  }

  const reverse = useRef(false);
  function start(x: number, y: number) {
    // Turning the lower end of the handle should not flip it through 180°.
    const angle = -dialRotation(value, { min, max });
    reverse.current = x * Math.sin(angle) + y * Math.cos(angle) < -0.45
      && Math.abs(x * Math.cos(angle) - y * Math.sin(angle)) < 0.25;
  }

  function point(x: number, y: number) {
    // The pivot has no bearing. Ignore finger jitter on the screw.
    if (Math.hypot(x, y) <= 0.13) return;
    const end = reverse.current ? -1 : 1;
    select(dialValueFromClockPoint(x * end, y * end, { min, max }));
  }

  function step(delta: number) {
    select(stepDialValue(current.current, delta, { min, max }));
  }

  return { ...props, min, max, target, select, step, start, point };
}

type Movement = ReturnType<typeof useDial>;

const styles = stylex.create({
  case: {
    position: 'relative', width: '100%', aspectRatio: '1', userSelect: 'none', containerType: 'inline-size',
    pointerEvents: 'none', borderRadius: '2%',
  },
  projected: (size: number) => ({ width: size, height: size }),
  plate: { position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: '2%' },
  aperture: { maskImage: 'radial-gradient(circle at 49% 49%, transparent 29.9%, black 30.2%)' },
  // The axis of the photographed escutcheon is just left of the door centre.
  ring: { position: 'absolute', top: '9%', insetInlineStart: '9%', width: '80%', height: '80%' },
  ticks: { position: 'absolute', inset: 0, width: '100%', height: '100%', color: 'var(--print-ink)' },
  notch: {
    position: 'absolute', display: 'grid', placeItems: 'center', transform: 'translate(-50%, -50%)',
    width: '17%', minWidth: 44, aspectRatio: '1', borderRadius: '50%', borderWidth: 0,
    padding: 0, margin: 0, cursor: 'pointer', pointerEvents: 'auto', touchAction: 'manipulation',
    color: '#241304', textShadow: '0 1px 1px #ffefbb', backgroundColor: 'transparent',
    fontFamily: 'Alegreya, Georgia, serif', fontWeight: 750, fontVariantNumeric: 'lining-nums tabular-nums',
    fontSize: '9.25cqw', lineHeight: 1, WebkitTapHighlightColor: 'transparent',
    ':focus-visible': { outline: '3px solid var(--print-ink)', outlineOffset: -2 },
    ':hover': { backgroundColor: { default: null, '@media (hover: hover)': '#fff1c755' } },
    ':disabled': { cursor: 'default' },
  },
  number: { width: '80%', height: '80%', display: 'grid', placeItems: 'center', borderRadius: '50%', paddingBottom: '5%' },
  selected: {
    color: 'var(--object-text)', backgroundColor: 'var(--print-wine)', textShadow: '0 1px 2px #290906',
    boxShadow: 'inset 0 2px 4px #160701ac, 0 1px 1px #fff1c7',
  },
  open: { backgroundColor: 'var(--print-success)' },
  mark: (x: number, y: number) => ({ left: x + '%', top: y + '%' }),
  bearing: {
    position: 'absolute', inset: '22.8%', borderRadius: '50%', boxShadow: '0 1.7cqw 2.1cqw #240f02ae, 0 .5cqw .5cqw #170b03b0',
  },
  handle: {
    position: 'absolute', inset: 0, borderRadius: '50%', width: '100%', height: '100%', pointerEvents: 'auto',
    touchAction: 'none', cursor: 'grab', ':active': { cursor: 'grabbing' },
  },
  motion: { transition: { default: 'transform 145ms cubic-bezier(.16,.8,.3,1)', '@media (prefers-reduced-motion: reduce)': 'none' } },
  angle: (radians: number) => ({ transform: 'rotate(' + radians + 'rad)' }),
  locked: { cursor: 'default', touchAction: 'pan-y', pointerEvents: 'none' },
  spoken: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' },
});

function Handle({ movement }: { movement: Movement }) {
  const { value, min, max, start, point, disabled, reducedMotion } = movement;
  const target = -dialRotation(value, { min, max });
  const [angle, setAngle] = useState(target);
  useEffect(() => setAngle(current => nearestDialAngle(current, target)), [target]);
  const pointer = useRef<number | null>(null);
  const read = (event: PointerEvent<HTMLImageElement>, apply = point) => {
    if (pointer.current !== event.pointerId || disabled) return;
    // Measure the fixed socket. The bounding box of a rotating square changes size.
    const bounds = event.currentTarget.parentElement!.getBoundingClientRect();
    apply((event.clientX - bounds.left) * 2 / bounds.width - 1, 1 - (event.clientY - bounds.top) * 2 / bounds.height);
  };
  return <img alt="" src={grip} draggable={false}
    {...stylex.props(styles.handle, !reducedMotion && styles.motion, styles.angle(angle), disabled && styles.locked)}
    onPointerDown={event => {
      if (disabled || !event.isPrimary || event.button !== 0) return;
      pointer.current = event.pointerId;
      capturePointer(event.currentTarget, event.pointerId);
      read(event, start);
    }}
    onPointerMove={event => { if (event.buttons) read(event); }}
    onPointerUp={event => { read(event); pointer.current = null; }}
    onPointerCancel={() => { pointer.current = null; }}
    onLostPointerCapture={() => { pointer.current = null; }} />;
}

// The same graduated ring, focus targets and live readout surround both spindles.
export function DialFace({ movement, size }: { movement: Movement; size?: number }) {
  const { theme, min, max, value, disabled, target, step, select } = movement;
  const count = max - min + 1;
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function turn(event: KeyboardEvent) {
      const face = ring.current;
      if (!face || disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const onPage = event.target === document.body && document.querySelectorAll('[data-safe-dial]').length === 1;
      if (!onPage && !(event.target instanceof Node && face.contains(event.target))) return;
      const direction = ['ArrowUp', 'ArrowRight'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = stepDialValue(value, direction, { min, max });
      face.querySelectorAll('button')[next - min]?.focus({ preventScroll: true });
      select(next);
    }
    window.addEventListener('keydown', turn);
    return () => window.removeEventListener('keydown', turn);
  }, [value, min, max, disabled, select]);

  const frame = stylex.props(styles.case, size !== undefined && styles.projected(size));
  return <div {...frame} ref={ring} data-safe-dial=""
    style={{ ...frame.style, ...toObjectThemeStyle(theme) }} role="group" aria-label="Segredo do cofre"
    onWheel={event => { if (event.deltaY) step(event.deltaY); }}>
    <img alt="" draggable={false} src={door} {...stylex.props(styles.plate, size !== undefined && styles.aperture)} />
    <div {...stylex.props(styles.ring)}>
      <svg viewBox="-100 -100 200 200" {...stylex.props(styles.ticks)} aria-hidden="true" stroke="currentColor">
        {Array.from({ length: count * 5 }, (_, i) => <path key={i} transform={'rotate(' + i * 72 / count + ')'}
          d={i % 5 ? 'M0 -95v5' : 'M0 -95v4'} strokeWidth={i % 5 ? 0.85 : 1.7} />)}
        <circle r="55" fill="none" strokeWidth="1.2" />
      </svg>
      <div {...stylex.props(styles.bearing)}>{size === undefined && <Handle movement={movement} />}</div>
      {Array.from({ length: count }, (_, i) => {
        const n = i + min;
        const angle = i * 2 * Math.PI / count;
        const active = n === value;
        return <button key={n} type="button" aria-label={'Girar para ' + n} aria-pressed={active} disabled={disabled}
          {...stylex.props(styles.notch, styles.mark(50 + 37 * Math.sin(angle), 50 - 37 * Math.cos(angle)))}
          onClick={() => select(n)}>
          <span {...stylex.props(styles.number, active && styles.selected, active && n === target && styles.open)}>{n}</span>
        </button>;
      })}
    </div>
    <output aria-label="Valor do disco" {...stylex.props(styles.spoken)}>{String(value).padStart(2, '0')}</output>
  </div>;
}

export function FlatDial(props: DialProps) {
  const movement = useDial(props);
  return <DialFace movement={movement} />;
}
