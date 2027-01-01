import * as stylex from '@stylexjs/stylex';
import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { beginGesture, isTapGesture, moveGesture, type GestureState } from '../../input/gesture';
import { capturePointer } from '../../input/pointerCapture';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import { pulse } from '../hardware/haptics';
import { compass, mapPins, sites } from '../hardware/models/navigation';
import { catches } from '../hardware/models/fittings';
import { Fasteners } from './Fasteners';
import { sensorInView } from './sensors';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  arrow: { fontSize: '7.8cqw', fontFamily: 'Georgia, serif' },
  label: { fontSize: 'clamp(11px,3.9cqw,19px)', lineHeight: 1.12, fontWeight: 800, textAlign: 'center', width: '90%' },
  route: { fontFamily: 'Georgia, serif', fontSize: 'max(16px,5cqw)', lineHeight: 1 },
  bearing: { borderRadius: '50%', width: '15%', height: '15%', fontSize: '5.4cqw', color: 'var(--print-ink)' },
  selected: { color: 'var(--print-light)' },
  activate: { width: '39%', fontSize: '4cqw', color: 'var(--print-ink)' },
  tracing: { position: 'absolute', inset: '0 0 20%', pointerEvents: 'auto', touchAction: 'none', cursor: 'crosshair' },
  pin: { width: '19%', height: '27%', touchAction: 'none', borderRadius: '50%', fontSize: '6cqw', color: 'var(--print-ink)' },
  token: { position: 'absolute', top: '66%', lineHeight: 1, fontVariantNumeric: 'lining-nums' },
});

type CompassDevice = typeof DeviceOrientationEvent & { requestPermission?: (absolute?: boolean) => Promise<'granted' | 'denied'> };
export function Compass(props: FaceProps) {
  const { flat, theme, heading, options, sequence, onChoose, status, reducedMotion, onClear } = props;
  const arrows = props.definition.kind === 'direction';
  const press = useRef<GestureState | null>(null);
  const locked = status === 'solved';
  const device = globalThis.DeviceOrientationEvent as CompassDevice | undefined;
  const [permission, setPermission] = useState(device?.requestPermission ? 'prompt' : 'allowed');
  const request = async (event: MouseEvent<HTMLButtonElement>) => {
    const trigger = event.currentTarget;
    let granted = false;
    try { granted = await device?.requestPermission?.(true) === 'granted'; }
    catch { /* The manual rose remains available. */ }
    if (sensorInView(trigger)) pulse(granted ? 'compass' : 'reject');
    setPermission(granted ? 'allowed' : 'denied');
  };
  // The four arrows occupy every other bearing on the same rose.
  const step = arrows ? 2 : 1;
  const selected = options.indexOf(sequence.at(-1) ?? '');
  const angle = (arrows ? null : heading) ?? Math.max(0,selected)*step*45;
  const prompt = !arrows && permission === 'prompt' && !locked;
  const message = arrows ? 'TOQUE NAS SETAS' : permission === 'denied' ? 'PERMISSÃO NEGADA · TOQUE NOS RUMOS' : 'TOQUE NOS RUMOS';
  const pieces = compass(angle,prompt,selected*step,arrows);
  const controlsY = 92.5;
  if (arrows) pieces.unshift(...catches(locked).map(part => ({...part, y:controlsY})));
  return <Surface pieces={pieces} flat={flat} theme={theme} reducedMotion={reducedMotion}>
    {options.map((label,i) => {
      const a=i*step*Math.PI/4;
      return <button key={label} type="button" disabled={locked}
        {...stylex.props(art.control, art.center, art.mark(50+25.5*Math.sin(a),44-25.2*Math.cos(a)), s.bearing, arrows && s.arrow, selected===i && s.selected)}
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          press.current = beginGesture('press', e);
          capturePointer(e.currentTarget,e.pointerId);
        }}
        onPointerMove={e => { if (press.current) press.current = moveGesture(press.current,e); }}
        onPointerCancel={e => { if (press.current?.pointerId === e.pointerId) press.current = null; }}
        onPointerUp={e => {
          const start = press.current;
          if (start?.pointerId !== e.pointerId) return;
          press.current = null;
          if (isTapGesture(moveGesture(start,e))) onChoose(label);
        }}
        onClick={e => { if (e.detail === 0) onChoose(label); }}>
        {label}
      </button>;
    })}
    {prompt && <button type="button" {...stylex.props(art.control, art.center, art.mark(50,44.65), s.activate)}
      onClick={request}>ATIVAR BÚSSOLA</button>}
    <div {...stylex.props(art.center, art.mark(50,arrows ? 83 : 82), s.label, arrows && !!sequence.length && s.route)}>
      {sequence.length ? sequence.slice(-6).join(' · ') : message}
    </div>
    {arrows ? <Fasteners {...props} verb="Confirmar" y={controlsY} /> :
      <button type="button" aria-label="Limpar" disabled={locked} onClick={onClear}
        {...stylex.props(art.control, art.center, art.mark(50,92.6),s.activate)}>LIMPAR</button>}
  </Surface>;
}

export function Pins(props: FaceProps) {
  const { flat, theme, options, sequence, onChoose, status } = props;
  const [tail, setTail] = useState<number[] | null>(null);
  const held = useRef<{ pointerId: number; visited: Set<string> } | null>(null);
  const trace = (e: PointerEvent<HTMLDivElement>, start = false) => {
    const thread = held.current;
    if (thread?.pointerId !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX-box.x)*100/box.width;
    const y = (e.clientY-box.y)*100/box.width;
    const i = sites.findIndex(([a,b]) => start ? Math.hypot(x-a,y-b-4) <= 12 : Math.hypot(x-a,y-b) <= 7);
    // Several pointer samples can arrive before React commits the new route.
    const pin = options[i];
    if (pin && !thread.visited.has(pin)) {
      thread.visited.add(pin);
      onChoose(pin);
    }
    if (!start) setTail([Math.min(98,Math.max(2,x)),Math.min(78,Math.max(3,y))]);
  };
  const stop = () => { held.current = null; setTail(null); };
  const route = sequence.map(item => options.indexOf(item));
  return <Surface pieces={[...mapPins(route,tail), ...catches(status==='solved')]} flat={flat} theme={theme}>
    <div {...stylex.props(s.tracing)} data-thread-segments={Math.max(0,route.length-1)}
      onPointerDown={e => {
        if (status === 'solved' || !e.isPrimary || e.button !== 0) return;
        held.current = { pointerId: e.pointerId, visited: new Set(sequence) };
        capturePointer(e.currentTarget,e.pointerId);
        trace(e,true);
      }} onPointerMove={e => trace(e)} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      {sites.map(([x,y],i) => <button key={i} type="button" aria-pressed={route.includes(i)} disabled={status === 'solved'}
        {...stylex.props(art.control, art.center, art.mark(x,(y+3)*1.25), s.pin, route.includes(i) && s.selected)}
        onClick={e => { if (!e.detail) onChoose(options[i]); }}>
        <span {...stylex.props(s.token)}>{options[i]}</span>
      </button>)}
    </div>
    <Fasteners {...props} verb="Selar a rota" />
  </Surface>;
}
