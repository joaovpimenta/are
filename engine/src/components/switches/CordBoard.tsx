import * as stylex from '@stylexjs/stylex';
import { useContext, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { crossings, movePlug, pinnedBy, socketAt, sockets, tracePlug, type CordContact } from '../../mechanisms/cords';
import type { AreTheme } from '../../theme';
import { ActiveInstrument, Apparatus, Surface, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { cordBoard } from '../hardware/models/cordBoard';
import { layCords, type HeldCord } from '../hardware/models/cordSpans';

type Props = {
  ends: readonly number[];
  theme: AreTheme;
  onChange: (next: readonly number[]) => void;
  ticket: string;
  onRead?: () => void;
};

const print = stylex.keyframes({
  '0%': { clipPath: 'inset(0 0 100% 0)' },
  '45%': { clipPath: 'inset(0 0 100% 0)' },
  '100%': { clipPath: 'inset(0 0 0 0)' },
});
const styles = stylex.create({
  board: { width: '100%', minWidth: 0 },
  hole: { width: '15.2%', height: '15.2%', zIndex: 2, borderRadius: '50%', touchAction: 'none', cursor: 'grab', ':active': { cursor: 'grabbing' } },
  crossing: { width: '11%', height: '11%', zIndex: 1, borderRadius: '50%', cursor: 'help' },
  spare: { cursor: 'pointer', touchAction: 'manipulation' },
  numeral: { lineHeight: 1, color: 'var(--print-ink)', fontSize: '4.61cqw', fontWeight: 800, fontVariantNumeric: 'lining-nums' },
  plaque: { width: '60%', top: '89.7%', left: '50%', fontSize: '4.86cqw', color: 'var(--print-ink)', fontWeight: 800,
    textAlign: 'center', lineHeight: 1, fontVariantNumeric: 'lining-nums' },
  snag: { cursor: 'not-allowed', ':active': { cursor: 'not-allowed' } },
  alert: { color: 'var(--print-wine)', fontSize: '4.46cqw' },
  feed: { animationName: print, animationDuration: '390ms', animationTimingFunction: 'ease-out' },
  ticket: { top: '90.7%', width: '55%', fontSize: '4.89cqw', letterSpacing: '.04em', color: 'var(--print-wine)' },
});

const names = ['vermelho', 'amarelo', 'turquesa', 'violeta', 'marfim'];
type Grip = { id: number; from: number; x: number; y: number; moved: boolean; at: CordContact };
type Readout = { message: string; blockedBy?: number; under?: number; inspecting?: boolean };
const caught = (k: number) => 'Sob o fio ' + names[k];
const obstructed = (k: number) => 'Fio ' + names[k] + ' bloqueia';
function gripPoint(e: PointerEvent<HTMLButtonElement>, grip: Grip) {
  const bounds = e.currentTarget.parentElement!.getBoundingClientRect();
  const start = socketAt(grip.from);
  const clamp = (v: number) => Math.max(7, Math.min(93, v));
  return {
    from: grip.from,
    x: clamp(start.x + 100 * (e.clientX - grip.x) / bounds.width),
    y: clamp(start.y + 100 * (e.clientY - grip.y) / bounds.height),
  };
}

function nearest(pin: HeldCord) {
  let distance = 9.1;
  let nearestSocket: number | undefined;
  for (const n of sockets) {
    const { x, y } = socketAt(n);
    const d = Math.hypot(x - pin.x, y - pin.y);
    if (d < distance) { nearestSocket = n; distance = d; }
  }
  return nearestSocket;
}

export function CordBoard({ ends, onChange, theme, ticket, onRead }: Props) {
  const active = useContext(ActiveInstrument);
  const still = useReducedInstrumentMotion();
  const sound = useFeedback();
  const [pin, setPin] = useState<HeldCord>();
  const [readout, display] = useState<Readout>();
  const grip = useRef<Grip | null>(null);
  const suppressClick = useRef(false);
  const count = crossings(ends);
  const { blockedBy, under } = readout ?? {};
  const near = pin && blockedBy === undefined ? nearest(pin) : undefined;
  const targets = useMemo(() => pin ? sockets.filter(n => !ends.includes(n) &&
    tracePlug(ends, pin.from, socketAt(n), pin).blockedBy === undefined) : [], [pin, ends]);
  const layout = useMemo(() => layCords(ends, pin), [ends, pin]);
  const pieces = useMemo(() => cordBoard(ends, { pin, near, blockedBy, under, targets }, layout),
    [ends, pin, near, blockedBy, under, targets, layout]);
  const clear = () => {
    grip.current = null;
    setPin(undefined);
    display(undefined);
  };
  useEffect(() => {
    if (!active) clear();
  }, [active]);

  function reject(message: string, options: { blockedBy?: number; under?: number; suppressPulse?: boolean } = {}) {
    const { blockedBy, under, suppressPulse } = options;
    display({ message, blockedBy, under });
    sound('reject', false, suppressPulse ? false : blockedBy === undefined ? 'reject' : 'blocked');
  }

  function place(from: number, to?: number, at?: CordContact) {
    clear();
    if (to === from) return;
    if (!to) return reject('Fora da tomada', { suppressPulse: true });
    if (ends.includes(to)) return reject('Tomada ocupada', { suppressPulse: at?.blockedBy !== undefined });
    const stop = tracePlug(ends, from, socketAt(to), at).blockedBy;
    if (stop !== undefined) {
      // A drag has already pulsed at contact. Tapping uses the same barrier.
      if (stop === at?.blockedBy) return display({ message: obstructed(stop), blockedBy: stop });
      return reject(obstructed(stop), { blockedBy: stop });
    }
    const next = movePlug(ends, from, to);
    if (next === ends) return reject('Sem passagem');
    const done = crossings(next) === 0;
    sound(done ? 'paper' : 'lever', done, done ? 'success' : 'seat');
    onChange(next);
  }

  const countLabel = count === 1 ? '1 cruzamento' : count + ' cruzamentos';
  const guidance = targets.length ? 'Encaixe em ' + targets.join(' ou ') : 'Sem passagem';
  return <section aria-label="Central telefônica" {...stylex.props(styles.board)}
    onKeyDown={e => {
      if (e.key !== 'Escape' || !(pin || grip.current || readout)) return;
      e.preventDefault();
      if (grip.current) suppressClick.current = true;
      clear();
    }}>
    <Apparatus label="Mesa de cabos 3D">{flat =>
      <Surface flat={flat} pieces={pieces} theme={theme}>
        {sockets.map(n => {
          const index = ends.indexOf(n);
          const jack = socketAt(n);
          const trap = pinnedBy(ends, n);
          const shut = index < 0 && !!pin && !targets.includes(n);
          const label = index < 0 ? 'livre' :
            'fio ' + names[index >> 1] + ', ' + ((index >> 1) + 1) + (index < 2 ? ' ponto' : ' pontos') + ', outra ponta em ' + ends[index ^ 1];
          return <button key={n} type="button" aria-label={'Tomada ' + n + ', ' + label}
            disabled={!count} aria-pressed={pin?.from === n} data-socket={n}
            aria-description={trap !== undefined ? caught(trap) : shut ? 'Caminho bloqueado' : undefined}
            {...stylex.props(art.control, art.center, art.mark(jack.x, jack.y + .86), styles.hole,
              index < 0 && styles.spare, (trap !== undefined || shut) && styles.snag)}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0 || grip.current) return;
              suppressClick.current = false;
              if (index < 0 || (pin && pin.from !== n)) return;
              capturePointer(e.currentTarget, e.pointerId);
              grip.current = { from: n, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, at: jack };
              if (trap !== undefined) reject(caught(trap), { blockedBy: trap, under: index >> 1 });
            }}
            onPointerMove={e => {
              const g = grip.current;
              if (!g || g.id !== e.pointerId) return;
              if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
              const lifting = !g.moved && !pin;
              g.moved = true;
              if (trap !== undefined) return;
              const point = gripPoint(e, g);
              const over = nearest(point);
              const goal = over && !ends.includes(over) ? socketAt(over) : point;
              const at = tracePlug(ends, n, goal, g.at);
              // A fast first move can already hit another cord. Only the
              // obstacle should be felt, once, until this contact breaks.
              if (at.blockedBy === undefined) {
                if (lifting) sound('pin', false, 'lift');
                display(undefined);
              } else if (at.blockedBy !== g.at.blockedBy) {
                reject(obstructed(at.blockedBy), { blockedBy: at.blockedBy });
              }
              g.at = at;
              setPin({ from: n, x: at.x, y: at.y });
            }}
            onPointerUp={e => {
              const g = grip.current;
              if (!g || g.id !== e.pointerId) return;
              grip.current = null;
              if (!g.moved) return;
              suppressClick.current = true;
              if (trap === undefined) place(n, nearest(gripPoint(e, g)), g.at);
            }}
            onPointerCancel={e => { if (grip.current?.id === e.pointerId) clear(); }}
            onLostPointerCapture={e => { if (grip.current?.id === e.pointerId) clear(); }}
            onClick={e => {
              if (grip.current || (e.detail && suppressClick.current)) return;
              if (pin) return place(pin.from, n);
              if (index < 0) return reject('Escolha um fio');
              if (trap !== undefined) {
                if (!e.detail) reject(caught(trap), { blockedBy: trap, under: index >> 1 });
                return;
              }
              display(undefined);
              sound('pin', false, 'lift');
              setPin({ from: n, ...jack });
            }}
            onKeyDown={e => {
              const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1
                : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (n - 1 + step + sockets.length) % sockets.length + 1;
              e.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-socket="' + next + '"]')?.focus();
            }} />;
        })}
        {!pin && layout.crossings.map(({ over, under: lower, x, y }) => {
          const shown = over === blockedBy && lower === under;
          const top = names[over];
          const message = top[0].toUpperCase() + top.slice(1) + ' sobre ' + names[lower];
          return <button key={over + '-' + lower} type="button"
            {...stylex.props(art.control, art.center, art.mark(x, y), styles.crossing)}
            aria-label={'Cruzamento dos fios ' + names[lower] + ' e ' + top} aria-pressed={shown}
            aria-description={message}
            onClick={() => {
              if (grip.current) return;
              sound('pin');
              display(shown && readout?.inspecting ? undefined : { message, blockedBy: over, under: lower, inspecting: true });
            }} />;
        })}
        {sockets.map(n => {
          const { x, y } = socketAt(n, 37.35);
          return <span key={n} aria-hidden="true" {...stylex.props(art.center, styles.numeral,
            art.mark(x - .08, y + .22 - (y - 50) * .01))}>{n}</span>;
        })}
        {count > 0 && <output aria-live="polite" {...stylex.props(art.center, styles.plaque, !!readout && styles.alert)}>
          {readout?.message ?? (pin ? guidance : countLabel)}
        </output>}
        {!count && <button type="button" {...stylex.props(art.control, art.center, styles.plaque, styles.ticket, !flat && !still && styles.feed)}
          aria-label={onRead ? 'Levar a fita ao decodificador. ' + ticket : ticket} disabled={!onRead}
          onClick={() => { sound('paper'); onRead?.(); }}>{ticket}{onRead && ' ›'}</button>}
      </Surface>}
    </Apparatus>
  </section>;
}
