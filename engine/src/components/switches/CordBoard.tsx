import * as stylex from '@stylexjs/stylex';
import { useContext, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { crossings, movePlug, pinnedBy, socketAt, sockets, tracePlug, type CordContact } from '../../mechanisms/cords';
import type { AreTheme } from '../../theme';
import { ActiveInstrument, Apparatus, Surface, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { cordBoard, type HeldCord } from '../hardware/models/cordBoard';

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
  hole: { width: '15.2%', height: '15.2%', borderRadius: '50%', touchAction: 'none', cursor: 'grab', ':active': { cursor: 'grabbing' } },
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
type Warning = { message: string; blockedBy?: number };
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
  const [warning, warn] = useState<Warning>();
  const grip = useRef<Grip | null>(null);
  const suppressClick = useRef(false);
  const count = crossings(ends);
  const blockedBy = warning?.blockedBy;
  const near = pin && blockedBy === undefined ? nearest(pin) : undefined;
  const targets = useMemo(() => pin ? sockets.filter(n => !ends.includes(n) &&
    tracePlug(ends, pin.from, socketAt(n), pin).blockedBy === undefined) : [], [pin, ends]);
  const pieces = useMemo(() => cordBoard(ends, { pin, near, blockedBy, targets }), [ends, pin, near, blockedBy, targets]);
  const clear = () => {
    grip.current = null;
    setPin(undefined);
    warn(undefined);
  };
  useEffect(() => {
    if (!active) clear();
  }, [active]);

  function reject(message: string, blockedBy?: number) {
    warn({ message, blockedBy });
    sound('reject');
  }

  function place(from: number, to?: number, at?: CordContact) {
    clear();
    if (to === from) return;
    if (!to) return reject('Fora da tomada');
    if (ends.includes(to)) return reject('Tomada ocupada');
    const stop = tracePlug(ends, from, socketAt(to), at).blockedBy;
    if (stop !== undefined) {
      // A drag has already pulsed at contact. Tapping uses the same barrier.
      if (stop === at?.blockedBy) return warn({ message: obstructed(stop), blockedBy: stop });
      return reject(obstructed(stop), stop);
    }
    const next = movePlug(ends, from, to);
    if (next === ends) return reject('Sem passagem');
    const done = crossings(next) === 0;
    sound(done ? 'paper' : 'lever', done);
    onChange(next);
  }

  const countLabel = count === 1 ? '1 cruzamento' : count + ' cruzamentos';
  const guidance = targets.length ? 'Encaixe em ' + targets.join(' ou ') : 'Sem passagem';
  return <section aria-label="Central telefônica" {...stylex.props(styles.board)}>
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
            }}
            onPointerMove={e => {
              const g = grip.current;
              if (!g || g.id !== e.pointerId) return;
              if (!g.moved) {
                if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
                g.moved = true;
                if (trap !== undefined) return reject(caught(trap), trap);
                sound('pin');
              }
              if (trap !== undefined) return;
              const point = gripPoint(e, g);
              const over = nearest(point);
              const goal = over && !ends.includes(over) ? socketAt(over) : point;
              const at = tracePlug(ends, n, goal, g.at);
              if (at.blockedBy === undefined) warn(undefined);
              else if (at.blockedBy !== g.at.blockedBy) reject(obstructed(at.blockedBy), at.blockedBy);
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
              if (trap !== undefined) return reject(caught(trap), trap);
              warn(undefined);
              sound('pin');
              setPin({ from: n, ...jack });
            }}
            onKeyDown={e => {
              if (e.key === 'Escape' && (pin || grip.current)) {
                e.preventDefault();
                clear();
                return;
              }
              const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1
                : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (n - 1 + step + sockets.length) % sockets.length + 1;
              e.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-socket="' + next + '"]')?.focus();
            }} />;
        })}
        {sockets.map(n => {
          const { x, y } = socketAt(n, 37.35);
          return <span key={n} aria-hidden="true" {...stylex.props(art.center, styles.numeral,
            art.mark(x - .08, y + .22 - (y - 50) * .01))}>{n}</span>;
        })}
        {count > 0 && <output aria-live="polite" {...stylex.props(art.center, styles.plaque, !!warning && styles.alert)}>
          {warning?.message ?? (pin ? guidance : countLabel)}
        </output>}
        {!count && <button type="button" {...stylex.props(art.control, art.center, styles.plaque, styles.ticket, !flat && !still && styles.feed)}
          aria-label={onRead ? 'Levar a fita ao decodificador. ' + ticket : ticket} disabled={!onRead}
          onClick={() => { sound('paper'); onRead?.(); }}>{ticket}{onRead && ' ›'}</button>}
      </Surface>}
    </Apparatus>
  </section>;
}
