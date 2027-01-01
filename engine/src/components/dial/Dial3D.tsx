import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { capturePointer, releasePointer } from '../../input/pointerCapture';
import { interactionDebugEnabled, recordPointerDebug } from '../../input/interactionDebug';
import { Html } from '@react-three/drei/web/Html.js';
import * as stylex from '@stylexjs/stylex';
import { dialRotation } from '../../mechanisms/dial';
import { toObjectThemeStyle } from '../../theme';
import { Assembly, useReducedInstrumentMotion } from '../hardware/Apparatus';
import { safe } from '../hardware/models/safe';
import { DialFace, type DialProps, type Movement, useDial } from './DialFace';

const labels = stylex.create({
  face: (side:number) => ({ position:'relative', pointerEvents:'none', containerType:'inline-size', width:side, height:side }),
});

// Retain the public scene component for adventures with their own Canvas.
// SafeDial mounts the same assembly inside the engine viewport instead.
export function Dial3D(props: DialProps) {
  const open = props.open ?? Boolean(props.disabled && props.value === (props.target ?? 7));
  const movement = useDial({ ...props, open });
  const { size, viewport } = useThree();
  const instant = useReducedInstrumentMotion(props.reducedMotion);
  const side = Math.min(size.width,size.height);
  return <>
    <group scale={Math.min(viewport.width,viewport.height)/100}>
      <Assembly pieces={safe(-dialRotation(movement.value,movement),open)} theme={props.theme} instant={instant} />
      {!open && <DialTarget movement={movement} />}
    </group>
    <Html center zIndexRange={[1,0]}>
      <div style={toObjectThemeStyle(props.theme)}>
        <div {...stylex.props(labels.face(side))}><DialFace movement={movement} flat={false} /></div>
      </div>
    </Html>
  </>;
}

export function DialTarget({ movement }: { movement: Movement }) {
  const { disabled, start, point, step } = movement;
  const { size, gl } = useThree();
  const side = Math.min(size.width, size.height);
  const pointer = useRef<number | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;
    // Only a touch on the grip owns the full turn. The door and bezel still scroll.
    function hold(event: TouchEvent) {
      if (disabled || event.touches.length !== 1 || !event.cancelable) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const { clientX, clientY } = event.touches[0];
      const dx = clientX - left - width / 2 + side * 0.01;
      const dy = clientY - top - height / 2;
      if (Math.hypot(dx, dy) < side * 0.216) event.preventDefault();
    }
    canvas.addEventListener('touchstart', hold, { passive: false });
    return () => canvas.removeEventListener('touchstart', hold);
  }, [disabled, gl, side]);

  function read(event: ThreeEvent<PointerEvent>, apply: boolean, release = false) {
    // Captured R3F intersections retain their original point outside the mesh.
    // Reproject the live ray onto the same fixed spindle plane in that case.
    const local = event.object.worldToLocal(event.point.clone());
    if (apply) {
      const ray = event.ray.clone().applyMatrix4(event.object.matrixWorld.clone().invert());
      if (ray.direction.z) ray.at(-ray.origin.z / ray.direction.z, local);
      point(local.x, local.y, release);
    } else start(local.x, local.y);
    const { pointerId, pointerType, clientX, clientY } = event.nativeEvent;
    recordPointerDebug({ pointerId, pointerType, clientX, clientY }, gl.domElement.getBoundingClientRect(), event.object.name, local);
  }

  return <mesh name="dial-hit-target" position={[-1, 0, 15]} scale={21.6}
      onPointerEnter={() => { if (!disabled) gl.domElement.style.cursor = 'grab'; }}
        onPointerLeave={() => { gl.domElement.style.cursor = ''; }}
        onPointerDown={event => {
          if (disabled || !event.nativeEvent.isPrimary || event.button !== 0) return;
          event.stopPropagation();
          pointer.current = event.pointerId;
          capturePointer(event.target, event.pointerId);
          gl.domElement.style.cursor = 'grabbing';
          read(event, false);
        }}
        onPointerMove={event => {
          if (disabled || pointer.current !== event.pointerId || !event.buttons) return;
          event.stopPropagation();
          read(event, true);
        }}
        onPointerUp={event => {
          if (pointer.current !== event.pointerId) return;
          event.stopPropagation();
          read(event, !disabled, true);
          pointer.current = null;
          releasePointer(event.target, event.pointerId);
          gl.domElement.style.cursor = disabled ? '' : 'grab';
        }}
        onPointerCancel={() => { pointer.current = null; gl.domElement.style.cursor = ''; }}
        onLostPointerCapture={() => { pointer.current = null; gl.domElement.style.cursor = ''; }}
        onWheel={event => { if (event.deltaY) step(event.deltaY); }}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial color={movement.theme.accent} transparent opacity={interactionDebugEnabled() ? 0.18 : 0} depthWrite={false} />
  </mesh>;
}
