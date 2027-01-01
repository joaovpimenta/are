import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { beginGesture, isTapGesture, moveGesture, type GestureState } from '../../input/gesture';
import { capturePointer } from '../../input/pointerCapture';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  projected: { pointerEvents: 'none' },
  arrow: { width: '17%', height: '17%', fontSize: '9cqw', fontFamily: 'Georgia, serif', borderRadius: '50%', color: 'var(--print-light)' },
  disc: { backgroundImage: 'radial-gradient(#5a311b, #261108)', boxShadow: '0 0 0 1px #ffda87, 0 3px 5px #000a', borderRadius: '50%',
    width: '12cqw', height: '12cqw', display: 'grid', placeItems: 'center', lineHeight: 1 },
  joint: { touchAction: 'none', width: '15%', height: '15%', borderRadius: '50%', cursor: 'grab',
    backgroundImage: 'radial-gradient(circle at 35% 24%, #fffce4, #eab853 17%, #88501d 47%, #3b1e06 62%, #f3cb7e 74%, #1f0c04)',
    boxShadow: '1px 4px 6px #140b05e0', ':active': { cursor: 'grabbing' } },
  push: (x: number, y: number) => ({ transform: 'translate(' + (x - 50) + '%, ' + (y - 50) + '%)' }),
  label: { padding: '1.3% 2%', backgroundColor: '#251408', color: '#ffe5ac', boxShadow: '0 0 0 1px #d29b49', borderRadius: 4,
    fontSize: 'clamp(12px,3.8cqw,19px)', lineHeight: 1.12, fontWeight: 800, textAlign: 'center', width: '85%' },
  route: { fontSize: '6cqw', lineHeight: 1 },
  bearing: { borderRadius: '50%', width: '16%', height: '16%', fontSize: '6cqw', color: 'var(--print-ink)' },
  type: { backgroundColor: '#f9e2b2', padding: 3, borderRadius: '50%', textShadow: '0 1px #fff' },
  selected: { backgroundImage: 'linear-gradient(#a9321e,#59160c)', color: '#fff1d1', boxShadow: '0 0 0 2px #ffc85c, 0 0 10px #ffab2c', textShadow: 'none' },
  needle: (angle: number) => ({ position: 'absolute', top: '25%', left: '45%', height: '48%', width: '10%',
    transform: 'rotate(' + angle + 'deg)', backgroundImage: 'linear-gradient(90deg, #a51e15 50%, #63130a 50%)',
    clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)' }),
  tail: { width: '100%', height: '50%', position: 'absolute', top: '50%', backgroundImage: 'linear-gradient(90deg,#8c8070 50%,#372e22 50%)' },
  pivot: { borderRadius: '50%', width: '7%', aspectRatio: '1' },
  activate: { width: '38%', padding: '1%', borderRadius: 6, fontSize: 'clamp(13px,4cqw,20px)' },
  cord: { position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 2px 1px #330a068c)' },
  tracing: { position: 'absolute', inset: 0, pointerEvents: 'auto', touchAction: 'none', cursor: 'crosshair' },
  pin: { width: '18%', height: '22%', touchAction: 'none', borderRadius: '50%', placeItems: 'end center' },
  token: { borderRadius: '50%', width: '8.6cqw', height: '8.6cqw', display: 'grid', placeItems: 'center', fontSize: '5.5cqw' },
  head: { position: 'absolute', top: '17%', width: '6cqw', height: '6cqw', borderRadius: '50%',
    backgroundImage: 'radial-gradient(circle at 31% 30%,#ffddb7,#bc2512 20%,#5a0c00 70%)', boxShadow: '0 3px 2px #310e0577' },
});

const stops = [[50, 26], [69, 45.5], [50, 64], [31, 45.5]];
const travel = [[0, -79], [79, 0], [0, 79], [-79, 0], [0, 0]];
export function Chest({ flat, theme, status, sequence, options, onChoose, reducedMotion }: FaceProps) {
  const press = useRef<GestureState | null>(null);
  const [position, setPosition] = useState(4);
  const locked = status === 'solved';
  const last = sequence.at(-1);
  useEffect(() => {
    if (!last) { setPosition(4); return; }
    setPosition(options.indexOf(last));
    const id = window.setTimeout(() => setPosition(4), 245);
    return () => window.clearTimeout(id);
  }, [last, options, sequence]);
  const parts = stops.map(([x, y], i) => ({ x, y, radius: 8.7, press: () => onChoose(options[i]) }));
  const [dx, dy] = travel[position] ?? travel[4];
  return <Surface name="chest" theme={theme} flat={flat} parts={parts}>
    {parts.map(({ x, y, press: select }, i) => <button type="button" disabled={locked} key={i}
      {...stylex.props(art.control, art.center, art.mark(x, y), s.arrow, !flat && s.projected)}
      onPointerDown={e => { press.current = beginGesture('press', e); }}
      onPointerMove={e => { if (press.current) press.current = moveGesture(press.current, e); }}
      onPointerCancel={() => { press.current = null; }}
      onClick={e => { if (!e.detail || (press.current && isTapGesture(press.current))) select(); press.current = null; }}>
      <span {...stylex.props(s.disc, options[i] === last && s.selected)}>{options[i]}</span>
    </button>)}
    <div aria-hidden="true" {...stylex.props(art.control, art.center, art.mark(50, 45.5), s.joint,
      !reducedMotion && art.fly, !reducedMotion && s.push(dx, dy))}
      onPointerDown={e => {
        if (locked) return;
        press.current = beginGesture('drag', e);
        capturePointer(e.currentTarget, e.pointerId);
      }}
      onPointerMove={e => {
        const start = press.current;
        if (start?.kind !== 'drag' || start.pointerId !== e.pointerId) return;
        const x = e.clientX - start.originX;
        const y = e.clientY - start.originY;
        setPosition(Math.max(Math.abs(x), Math.abs(y)) < 15 ? 4 : Math.abs(y) > Math.abs(x) ? y > 0 ? 2 : 0 : x > 0 ? 1 : 3);
      }}
      onPointerUp={() => { if (position < 4) onChoose(options[position]); press.current = null; setPosition(4); }}
      onPointerCancel={() => { press.current = null; setPosition(4); }} />
    <div {...stylex.props(art.center, art.mark(50, 91), s.label, !!sequence.length && s.route)}>
      {sequence.length ? sequence.slice(-8).join(' · ') : 'AGUARDANDO ENTRADA'}
    </div>
  </Surface>;
}

type CompassDevice = typeof DeviceOrientationEvent & { requestPermission?: (absolute?: boolean) => Promise<'granted' | 'denied'> };
export function Compass({ flat, theme, heading, options, sequence, onChoose, status, reducedMotion }: FaceProps) {
  const device = globalThis.DeviceOrientationEvent as CompassDevice | undefined;
  const [permission, setPermission] = useState(device?.requestPermission ? 'prompt' : 'allowed');
  const request = async () => {
    try { setPermission(await device?.requestPermission?.(true) === 'granted' ? 'allowed' : 'denied'); }
    catch { setPermission('denied'); }
  };
  const angle = heading ?? Math.max(0, options.indexOf(sequence.at(-1) ?? '')) * 45;
  const prompt = permission === 'prompt' && status !== 'solved';
  const message = permission === 'denied' ? 'PERMISSÃO NEGADA · TOQUE NOS RUMOS' : 'TOQUE NOS RUMOS';
  return <Surface name="compass" flat={flat} theme={theme} parts={[{ x: 50, y: 49, radius: 4, shape: 'pin' },
    ...(prompt ? [{ x: 50, y: 49, radius: 18, press: request }] : [])]}>
    <div {...stylex.props(s.needle(angle), !reducedMotion && art.fly)}><span {...stylex.props(s.tail)} /></div>
    <span {...stylex.props(art.center, art.mark(50, 49), art.raised, s.pivot)} />
    {options.map((label, i) => {
      const a = i * Math.PI / 4;
      return <button key={label} type="button" disabled={status === 'solved'} onClick={() => onChoose(label)}
        {...stylex.props(art.control, art.center, art.mark(50 + 29 * Math.sin(a), 49 - 29 * Math.cos(a)), s.bearing)}>
        <span {...stylex.props(s.type, sequence.at(-1) === label && s.selected)}>{label}</span>
      </button>;
    })}
    {prompt && <button type="button" {...stylex.props(art.control, art.raised, art.center, art.mark(50, 49), s.activate, !flat && s.projected)}
      onClick={request}>ATIVAR BÚSSOLA</button>}
    <div {...stylex.props(art.center, art.mark(50, 93), s.label)}>{sequence.length ? sequence.slice(-6).join(' · ') : message}</div>
  </Surface>;
}

const sites = [[18, 17], [49, 19], [80, 15], [17, 46], [49, 45.5], [80, 45], [18, 79], [49, 69], [80, 79]];
export function Pins({ flat, theme, options, sequence, onChoose, status }: FaceProps) {
  const [tail, setTail] = useState<number[] | null>(null);
  const held = useRef<number | null>(null);
  const trace = (e: PointerEvent<HTMLDivElement>, start = false) => {
    if (held.current !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.x) * 100 / box.width;
    const y = (e.clientY - box.y) * 100 / box.height;
    // The number tag accepts a tap. Only a pin catches a passing thread.
    const i = sites.findIndex(([a, b]) => start
      ? Math.hypot(x - a, y - b - 4) <= 11.5
      : Math.hypot(x - a, y - b) <= 6.5);
    if (options[i] && !sequence.includes(options[i])) onChoose(options[i]);
    setTail([x, y]);
  };
  const stop = () => { held.current = null; setTail(null); };
  const route = sequence.map(item => sites[options.indexOf(item)]);
  if (tail) route.push(tail);
  return <Surface name="pins" flat={flat} theme={theme} parts={sites.map(([x,y], i) => ({ x, y, radius: 2.9, shape: 'pin', lit: sequence.includes(options[i]) }))}>
    <svg {...stylex.props(s.cord)} viewBox="0 0 100 100" aria-hidden="true">
      <polyline fill="none" stroke="#831709" strokeWidth="1.15" points={route.join(' ')} />
    </svg>
    <div {...stylex.props(s.tracing)}
      onPointerDown={e => {
        if (status === 'solved' || !e.isPrimary) return;
        held.current = e.pointerId;
        capturePointer(e.currentTarget, e.pointerId);
        trace(e, true);
      }} onPointerMove={trace} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      {sites.map(([x,y],i) => <button key={i} type="button" aria-pressed={sequence.includes(options[i])} disabled={status === 'solved'}
        {...stylex.props(art.control, art.center, art.mark(x, y + 4), s.pin)}
        onClick={e => { if (!e.detail) onChoose(options[i]); }}>
        {sequence.includes(options[i]) && <span {...stylex.props(s.head)} />}
        <span {...stylex.props(art.raised, s.token)}>{options[i]}</span>
      </button>)}
    </div>
  </Surface>;
}
