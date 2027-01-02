import * as stylex from '@stylexjs/stylex';
import { useFrame, useThree } from '@react-three/fiber';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import type { Group, MeshPhongMaterial } from 'three';
import { prefersReducedMotion } from '../../core/reducedMotion';
import { nearestDialAngle } from '../../mechanisms/dial';
import { toObjectThemeStyle, type AreTheme } from '../../theme';
import { HardwareViewport } from './HardwareViewport';
import { hapticContact } from './haptics';
import { InstrumentBoundary, supportsWebGL, usesSoftwareDriver } from './Instrument';
import { forge, type Piece } from './Workshop';
import { studioMaterial } from './finishes';
import { azimuth, inclination, renderSoftware } from './software';

export const ActiveInstrument = createContext(true);
export const InstrumentMotion = createContext<boolean | undefined>(undefined);
export function useReducedInstrumentMotion(value?:boolean) {
  const inherited = useContext(InstrumentMotion);
  return value ?? inherited ?? prefersReducedMotion();
}
const styles = stylex.create({
  box: { width: 'min(100%, 458px)', minWidth: 0, aspectRatio: '1', position: 'relative', justifySelf: 'center', marginInline: 'auto' },
  face: { width: '100%', height: '100%', position: 'relative', containerType: 'inline-size', userSelect: 'none', pointerEvents: 'none' },
  depth: { position: 'absolute', inset: 0, filter: 'drop-shadow(1cqw 2cqw 1.8cqw #10060191)', pointerEvents: 'auto' },
  canvas: { width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' },
});

type JointProps = { piece: Piece; theme: AreTheme; material: MeshPhongMaterial; instant: boolean };

function Joint({ piece, ...props }: JointProps) {
  const { theme, material, instant } = props;
  const { x = 0, y = 0, z = 0, turn = 0, tilt = 0, swing = 0, scale = 1, speed = 23 } = piece;
  const geometry = useMemo(() => forge(piece.draw, theme, false, usesSoftwareDriver()), [piece.draw, theme]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const group = useRef<Group>(null);
  const initial = useRef({ x, y, z, turn, tilt, swing, scale });
  const refresh = useThree(state => state.invalidate);
  const firstFrame = useRef(true);
  useLayoutEffect(() => { firstFrame.current = true; refresh(); }, [x,y,z,turn,tilt,swing,scale,instant,refresh]);
  useFrame(({ invalidate }, dt) => {
    const object = group.current!;
    let moving = false;
    // A demand loop's first delta includes idle time. Subsequent frames use
    // elapsed time, so a slow device cannot stretch one click over seconds.
    const elapsed = firstFrame.current && !usesSoftwareDriver() ? Math.min(dt,.04) : dt;
    firstFrame.current = false;
    function move(from: number, to: number) {
      if (instant || !speed || Math.abs(to - from) < .001) return to;
      const next = from + (to - from) * (1 - Math.exp(-speed * elapsed));
      if (Math.abs(to-next) < .001) return to;
      moving = true;
      return next;
    }
    const p = object.position, r = object.rotation;
    p.set(move(p.x,x), move(p.y,-y), move(p.z,z));
    object.scale.setScalar(move(object.scale.x,scale));
    r.set(move(r.x,nearestDialAngle(r.x,tilt)), move(r.y,swing), move(r.z,nearestDialAngle(r.z,-turn)), 'ZYX');
    if (moving) invalidate();
  });
  const at = initial.current;
  return <group ref={group} scale={at.scale} position={[at.x,-at.y,at.z]} rotation={[at.tilt,at.swing,-at.turn,'ZYX']}>
    <mesh geometry={geometry} material={material} castShadow receiveShadow dispose={null} />
    {piece.children?.map((p,i) => <Joint key={i} piece={p} {...props} />)}
  </group>;
}

export function Assembly({ pieces, theme, instant }: { pieces: Piece[]; theme: AreTheme; instant: boolean }) {
  const material = useMemo(studioMaterial, []);
  useEffect(() => () => material.dispose(), [material]);
  return <group rotation={[inclination, azimuth, 0]}>
    <group position={[-50, 50, 0]}>
      {pieces.map((piece,i) => <Joint key={i} piece={piece} theme={theme} material={material} instant={instant} />)}
    </group>
  </group>;
}

export function Projection({ pieces, theme, small = false, miniature = false }: { pieces: Piece[]; theme: AreTheme; small?: boolean; miniature?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const target = canvas.current;
    if (!target || typeof CanvasRenderingContext2D === 'undefined') return;
    const paint = () => renderSoftware(target, pieces, theme, Math.min(small ? 220 : 640, Math.round(target.clientWidth * 1.5)), small || miniature);
    paint();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (target.width !== Math.min(small ? 220 : 640, Math.round(target.clientWidth * 1.5))) paint();
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [pieces, theme, small, miniature]);
  return <canvas ref={canvas} {...stylex.props(styles.canvas)} aria-hidden="true" data-renderer="software" />;
}

type SurfaceProps = {
  pieces: Piece[]; theme: AreTheme; children?: ReactNode; flat?: boolean; reducedMotion?: boolean;
  rayTarget?: ReactNode; label?: string;
};

export function Surface({ pieces, children, theme, flat, reducedMotion, rayTarget, label = 'Mecanismo 3D' }: SurfaceProps) {
  const active = useContext(ActiveInstrument);
  const instant = useReducedInstrumentMotion(reducedMotion);
  return <div {...stylex.props(styles.face)} {...hapticContact} style={toObjectThemeStyle(theme)}>
    {active && <div {...stylex.props(styles.depth)}>
      {flat ? <Projection pieces={pieces} theme={theme} /> :
        <HardwareViewport ariaLabel={label}>
          <Assembly pieces={pieces} theme={theme} instant={instant} />
          {rayTarget}
        </HardwareViewport>}
    </div>}
    {children}
  </div>;
}

// Native controls stay mounted when scrolling the archive. Only the renderer
// sleeps, so focus, entered values and pointer ownership survive a remount.
export function Apparatus({ label, active = true, children }: { label: string; active?: boolean; children: (flat: boolean) => ReactNode }) {
  const visible = useContext(ActiveInstrument);
  return <div {...stylex.props(styles.box)} aria-label={label}>
    <ActiveInstrument.Provider value={active && visible}>
      <InstrumentBoundary fallback={children(true)}>{children(!supportsWebGL())}</InstrumentBoundary>
    </ActiveInstrument.Provider>
  </div>;
}
