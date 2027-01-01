import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { defaultTheme, type AreTheme } from '../../theme';
import { Apparatus, Projection, Surface } from './Apparatus';
import { pulse } from './haptics';
import { evidence, type Artifact } from './models/evidence';
import type { Piece } from './Workshop';

const styles = stylex.create({
  sample: { display: 'block', width: '100%', maxWidth: 120, aspectRatio: '1', pointerEvents: 'none', filter: 'drop-shadow(1px 3px 2px #210c0759)' },
  stamp: { width: 'min(46%,154px)', maxWidth: 154 },
  portrait: { width: 'clamp(70px,20vw,104px)' },
  full: { maxWidth: 430, justifySelf: 'center' },
  inspect: { position: 'relative', cursor: 'grab', touchAction: 'pan-y', ':active': { cursor: 'grabbing' },
    ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: -3 } },
});

export function Miniature({ pieces, theme = defaultTheme, size }: { pieces: Piece[]; theme?: AreTheme; size?: 'portrait'|'stamp'|'full' }) {
  return <span aria-hidden="true" {...stylex.props(styles.sample,size==='stamp' && styles.stamp,
    size==='portrait' && styles.portrait,size==='full' && styles.full)}>
    <Projection pieces={pieces} theme={theme} small={size!=='full'} />
  </span>;
}

const pivot = () => {};
export function Study({ name, theme }: { name: Artifact; theme: AreTheme }) {
  const [angle, setAngle] = useState(0);
  const start = useRef<{ pointer: number; x: number; angle: number } | null>(null);
  const rotate = (a: number) => {
    const next = Math.max(-1.35, Math.min(1.35, a));
    if (angle === next) return;
    if (Math.abs(next) === 1.35) pulse('tooth');
    else if (angle && angle * next <= 0) pulse('seat');
    setAngle(next);
  };
  const pieces = evidence(name).map(p => ({...p,x:(p.x??0)-50,y:(p.y??0)-50}));
  return <div {...stylex.props(styles.inspect)} tabIndex={0} aria-label="Girar objeto" role="slider"
    aria-valuemin={-77} aria-valuemax={77} aria-valuenow={Math.round(angle*180/Math.PI)}
    onKeyDown={e => {
      if (e.key==='ArrowLeft' || e.key==='ArrowRight' || e.key==='Home') {
        e.preventDefault();
        rotate(e.key==='Home' ? 0 : angle + (e.key==='ArrowLeft' ? -.17 : .17));
      }
    }}
    onPointerDown={e => {
      if (!e.isPrimary || e.button!==0) return;
      capturePointer(e.currentTarget,e.pointerId);
      start.current={pointer:e.pointerId,x:e.clientX,angle};
    }}
    onPointerMove={e => {
      const drag=start.current;
      if (drag?.pointer===e.pointerId && e.buttons) rotate(drag.angle+3.2*(e.clientX-drag.x)/e.currentTarget.clientWidth);
    }}
    onPointerUp={() => { start.current=null; }} onPointerCancel={() => { start.current=null; }}>
    <Apparatus label="Objeto em exame">{flat => <Surface flat={flat} theme={theme}
      pieces={[{draw:pivot,x:50,y:50,swing:angle,children:pieces}]} />}</Apparatus>
  </div>;
}
