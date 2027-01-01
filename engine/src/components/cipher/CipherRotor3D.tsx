import * as stylex from '@stylexjs/stylex';
import { useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { AreTheme } from '../../theme';
import { capturePointer } from '../../input/pointerCapture';
import { nearestDialAngle } from '../../mechanisms/dial';
import { decoder, rotorPitch } from '../hardware/models/decoder';
import { toothAngle } from '../hardware/models/rotorNumerals';
import { Surface, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';

type CipherRotor3DProps = {
  values: readonly number[]; solution?: readonly number[]; theme: AreTheme;
  disabled?: boolean; flat?: boolean; onStep: (index: number, direction: number) => void;
};

const s = stylex.create({
  drums: { position: 'absolute', inset: '20% 8% 26%', display: 'flex', pointerEvents: 'auto' },
  drum: { flex: 1, display: 'grid', gridTemplateRows: '1fr 1.12fr 1fr', touchAction: 'none',
    cursor: 'grab', ':active': { cursor: 'grabbing' } },
  neighbor: { justifySelf: 'center', width: '82%', touchAction: 'none',
    ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: -3, boxShadow: 'none' } },
  lower: { gridRow: '3' },
  locked: { touchAction: 'pan-y', cursor: 'default' },
  flag: { textAlign: 'center', color: 'var(--print-ink)', fontSize: '4.3cqw', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em' },
});

type Grip = {
  pointer: number; index: number; y: number; pitch: number;
  origin: number; tooth: number; moved: boolean;
};

function nearest(current: number, value: number) {
  return nearestDialAngle(current * toothAngle, value * toothAngle) / toothAngle;
}

// Use one clock for both the WebGL and software projections. A new touch can
// interrupt the settling motion and take hold of the actual, fractional pose.
function useRotorTravel(values: readonly number[], held: number | null) {
  const reduced = useReducedInstrumentMotion();
  const [positions, setPositions] = useState(values);
  useLayoutEffect(() => {
    const distances = values.map((value, i) => {
      if (held === i || positions[i] === undefined) return 0;
      return nearest(value, positions[i]) - value;
    });
    if (positions.length !== values.length) return setPositions(values);
    if (!distances.some(d => Math.abs(d) > .0001)) return;
    if (reduced) return setPositions(values.map((value, i) => held === i ? positions[i] : value));
    const start = performance.now();
    const duration = Math.max(...distances.map(Math.abs)) < .51 ? 125 : 205;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now-start)/duration));
      const remaining = (1-t) ** 3;
      setPositions(prev => values.map((value,i) => held === i ? prev[i] : value + distances[i]*remaining));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [values, held, reduced]);
  return { positions, setPositions };
}

export function CipherRotor3D({ values, solution, theme, disabled, onStep, flat }: CipherRotor3DProps) {
  const solved = solution && solution.length === values.length && values.every((v, i) => v === solution[i]);
  const locked = disabled || solved;
  const sound = useFeedback();
  const id = useId();
  const grip = useRef<Grip | null>(null);
  const dragged = useRef(false);
  const [held, setHeld] = useState<number | null>(null);
  const { positions, setPositions } = useRotorTravel(values, locked ? null : held);
  const pieces = useMemo(() => decoder(positions, solved), [positions, solved]);

  // The controlled mechanism accepts one tooth per update. A coalesced
  // pointer event can cross several teeth, including the winning one.
  const pending = useRef<{ index: number; steps: number } | null>(null);
  const turn = (index: number, steps: number) => {
    if (locked || !steps) return;
    const direction = Math.sign(steps);
    const next = (values[index] + direction + 10) % 10;
    const opens = solution?.length === values.length && solution.every((v, i) => v === (index === i ? next : values[i]));
    // Keep one full revolution so a large jump cannot skip the solution.
    const rest = Math.abs(steps) > 10 ? direction * 9 + steps % 10 : steps - direction;
    pending.current = rest && !opens ? { index, steps: rest } : null;
    if (!pending.current) sound('tooth', opens, opens ? 'success' : 'rotor');
    onStep(index, direction);
  };
  useLayoutEffect(() => {
    const request = pending.current;
    pending.current = null;
    if (request) turn(request.index, request.steps);
  }, [values]);

  function follow(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || g.pointer !== e.pointerId || locked) return;
    const travel = e.clientY - g.y;
    if (!g.moved && Math.abs(travel) < 4) return;
    g.moved = true;
    const position = g.origin + travel/g.pitch;
    setPositions(prev => prev[g.index] === position ? prev : prev.map((value, i) => g.index === i ? position : value));
    const tooth = Math.round(position);
    const steps = tooth - g.tooth;
    g.tooth = tooth;
    turn(g.index, steps);
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || g.pointer !== e.pointerId) return;
    if (e.type === 'pointerup') follow(e);
    dragged.current = g.moved;
    grip.current = null;
    setHeld(null);
  }

  return <Surface theme={theme} flat={flat} pieces={pieces}>
    <div {...stylex.props(s.drums)}>
      {values.map((value, i) => <div key={i} {...stylex.props(s.drum, locked && s.locked)}
        role="group" aria-label={'Cilindro ' + (i + 1)}
        onPointerDown={e => {
          if (locked || !e.isPrimary || e.button !== 0 || grip.current) return;
          const pitch = rotorPitch(e.currentTarget.getBoundingClientRect().width, values.length);
          if (!pitch) return;
          setHeld(i);
          dragged.current = false;
          grip.current = { pointer: e.pointerId, index: i, y: e.clientY, pitch,
            origin: nearest(value, positions[i]), tooth: value, moved: false };
          capturePointer(e.target, e.pointerId);
        }}
        onPointerMove={e => { if (e.buttons) follow(e); }}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onKeyDown={e => {
          if (locked || e.altKey || e.ctrlKey || e.metaKey) return;
          const direction = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 :
            e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
          if (!direction) return;
          e.preventDefault();
          turn(i, direction);
        }}>
        <output {...stylex.props(art.hidden)} id={id+i} aria-label={'Rotor ' + (i + 1)}>{value}</output>
        {[1,-1].map(direction => <button key={direction} type="button" disabled={locked}
          {...stylex.props(art.control, s.neighbor, direction < 0 && s.lower, locked && s.locked)}
          aria-describedby={id+i} aria-label={(direction === 1 ? 'Aumentar rotor ' : 'Diminuir rotor ') + (i + 1)}
          onClick={e => { if (!e.detail || !dragged.current) turn(i, direction); }} />)}
      </div>)}
    </div>
    <span {...stylex.props(art.center, art.mark(50, 83.3), s.flag)}>{solved ? 'Destravado' : 'Segredo'}</span>
  </Surface>;
}
