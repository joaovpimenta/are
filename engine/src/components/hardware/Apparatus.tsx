import * as stylex from '@stylexjs/stylex';
import { useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Suspense, useRef, type ReactNode } from 'react';
import { SRGBColorSpace } from 'three';
import { beginGesture, moveGesture, isTapGesture, type GestureState } from '../../input/gesture';
import { capturePointer, releasePointer } from '../../input/pointerCapture';
import { toObjectThemeStyle, toThreeTheme, type AreTheme } from '../../theme';
import { objectArt, Picture, type Plate } from './Art';
import { HardwareViewport } from './HardwareViewport';
import { InstrumentBoundary, supportsWebGL } from './Instrument';

export type Fitting = {
  x: number; y: number; radius: number; lit?: boolean; shape?: 'lens' | 'key' | 'pin' | 'slot';
  press?: () => void;
};
type Surface = {
  name: Plate; theme: AreTheme; parts?: readonly Fitting[]; children: ReactNode; flat?: boolean;
};

const styles = stylex.create({
  box: { width: 'min(100%, 458px)', minWidth: 0, aspectRatio: '1', position: 'relative', justifySelf: 'center', marginInline: 'auto',
    borderRadius: '2%', overflow: 'hidden', boxShadow: '0 6px 12px #1006027a' },
  face: { width: '100%', height: '100%', position: 'relative', containerType: 'inline-size', userSelect: 'none', pointerEvents: 'none' },
  depth: { position: 'absolute', inset: 0, pointerEvents: 'auto' },
});

function Backing({ name }: { name: Plate }) {
  const plate = useTexture(objectArt(name));
  plate.colorSpace = SRGBColorSpace;
  return <mesh position={[0, 0, 0]}>
    <planeGeometry args={[100, 100]} />
    <meshBasicMaterial map={plate} toneMapped={false} />
  </mesh>;
}

function Part({ piece, theme }: { piece: Fitting; theme: AreTheme }) {
  const { x, y, radius, lit, shape, press } = piece;
  const colors = toThreeTheme(theme);
  const hold = useRef<GestureState | null>(null);
  return <group position={[x - 50, 50 - y, 0.05]}>
    {shape && <mesh rotation={[Math.PI / 2, 0, 0]}>
      {shape === 'slot' ? <boxGeometry args={[radius * 2, 0.35, radius * 2]} />
        : shape === 'pin' ? <sphereGeometry args={[radius, 24, 16]} />
          : <cylinderGeometry args={[radius, radius * 1.04, 0.55, 40]} />}
      <meshStandardMaterial color={lit ? colors.metalLight : shape === 'lens' ? colors.accentSoft : colors.metal}
        metalness={0.47} roughness={0.24} emissive={lit ? colors.glow : colors.metalDark} emissiveIntensity={lit ? 0.66 : 0.08} />
    </mesh>}
    {press && <mesh name="engraved-target" position={[0, 0, 0.1]}
      onPointerDown={e => {
        if (!e.nativeEvent.isPrimary || e.button !== 0) return;
        e.stopPropagation();
        hold.current = beginGesture('press', e.nativeEvent);
        capturePointer(e.target, e.pointerId);
      }}
      onPointerMove={e => { if (hold.current) hold.current = moveGesture(hold.current, e.nativeEvent); }}
      onPointerCancel={() => { hold.current = null; }}
      onLostPointerCapture={() => { hold.current = null; }}
      onPointerUp={e => {
        if (!hold.current || hold.current.pointerId !== e.pointerId) return;
        const tap = isTapGesture(moveGesture(hold.current, e.nativeEvent));
        hold.current = null;
        releasePointer(e.target, e.pointerId);
        if (tap) press();
      }}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
  </group>;
}

// One square coordinate space for the raycaster and the native controls.
// Keep focus and pointer capture when the 3D layer goes to sleep off screen.
function Mounted({ name, theme, parts }: Omit<Surface, 'children'>) {
  const { viewport, camera } = useThree();
  const view = viewport.getCurrentViewport(camera);
  return <group quaternion={camera.quaternion} scale={Math.min(view.width, view.height) / 100}>
    <Suspense fallback={null}><Backing name={name} /></Suspense>
    {parts?.map((piece, i) => <Part key={i} piece={piece} theme={theme} />)}
  </group>;
}

export function Surface({ children, ...props }: Surface) {
  return <div {...stylex.props(styles.face)} style={toObjectThemeStyle(props.theme)}>
    <Picture name={props.name} size="laid" />
    {!props.flat && <div {...stylex.props(styles.depth)}>
      <HardwareViewport minAspect={1} ariaLabel="Relevo do instrumento"><Mounted {...props} /></HardwareViewport>
    </div>}
    {children}
  </div>;
}

export function Apparatus({ label, active = true, children }: { label: string; active?: boolean; children: (flat: boolean) => ReactNode }) {
  return <div {...stylex.props(styles.box)} aria-label={label}>
    <InstrumentBoundary fallback={children(true)}>{children(!active || !supportsWebGL())}</InstrumentBoundary>
  </div>;
}
