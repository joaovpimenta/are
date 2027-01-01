import { useTexture } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Suspense, useEffect, useRef } from 'react';
import { SRGBColorSpace, type Group } from 'three';
import { capturePointer, releasePointer } from '../../input/pointerCapture';
import { interactionDebugEnabled, recordPointerDebug } from '../../input/interactionDebug';
import { dialRotation, nearestDialAngle } from '../../mechanisms/dial';
import { toThreeTheme } from '../../theme';
import { HardwareLabel } from '../hardware/HardwareLabel';
import { DialFace, grip, useDial, type DialProps } from './DialFace';

function Enamel() {
  const texture = useTexture(grip);
  texture.colorSpace = SRGBColorSpace;
  return <mesh>
    <circleGeometry args={[1, 96]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

export function Dial3D(props: DialProps) {
  const movement = useDial(props);
  const { min, max, value, disabled, reducedMotion, theme, start, point, step } = movement;
  const { camera, size, viewport, gl } = useThree();
  const side = Math.min(size.width, size.height);
  const world = viewport.getCurrentViewport(camera);
  const unit = Math.min(world.width, world.height);
  const metal = toThreeTheme(theme);
  const rotor = useRef<Group>(null);
  const pointer = useRef<number | null>(null);
  const target = dialRotation(value, { min, max });
  const initial = useRef(target);

  useFrame(({ invalidate }, delta) => {
    if (!rotor.current) return;
    const rotation = rotor.current.rotation;
    const end = nearestDialAngle(rotation.z, target);
    if (reducedMotion || Math.abs(end - rotation.z) < 0.001) rotation.z = end;
    else {
      rotation.z += (end - rotation.z) * (1 - Math.exp(-26 * delta));
      invalidate();
    }
  });

  useEffect(() => {
    const canvas = gl.domElement;
    // Only a touch on the grip owns the full turn. The door and bezel still scroll.
    function hold(event: TouchEvent) {
      if (disabled || event.touches.length !== 1 || !event.cancelable) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const { clientX, clientY } = event.touches[0];
      const dx = clientX - left - width / 2 + side * 0.01;
      const dy = clientY - top - height / 2 + side * 0.01;
      if (Math.hypot(dx, dy) < side * 0.216) event.preventDefault();
    }
    canvas.addEventListener('touchstart', hold, { passive: false });
    return () => canvas.removeEventListener('touchstart', hold);
  }, [disabled, gl, side]);

  function read(event: ThreeEvent<PointerEvent>, apply: boolean) {
    // Captured R3F intersections retain their original point outside the mesh.
    // Reproject the live ray onto the same fixed spindle plane in that case.
    const local = event.object.worldToLocal(event.point.clone());
    if (apply) {
      const ray = event.ray.clone().applyMatrix4(event.object.matrixWorld.clone().invert());
      if (ray.direction.z) ray.at(-ray.origin.z / ray.direction.z, local);
      point(local.x, local.y);
    } else start(local.x, local.y);
    const { pointerId, pointerType, clientX, clientY } = event.nativeEvent;
    recordPointerDebug({ pointerId, pointerType, clientX, clientY }, gl.domElement.getBoundingClientRect(), event.object.name, local);
  }

  return <group quaternion={camera.quaternion}>
    <group position={[-0.01 * unit, 0.01 * unit, 0]} scale={unit * 0.218}>
      <mesh position={[0, 0, -0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.01, 1.08, 0.17, 80]} />
        <meshStandardMaterial color={metal.metalDark} metalness={0.55} roughness={0.38} />
      </mesh>
      <group ref={rotor} rotation={[0, 0, initial.current]}>
        <Suspense fallback={null}><Enamel /></Suspense>
        <mesh position={[0, 0, 0.006]}>
          <torusGeometry args={[0.985, 0.009, 6, 96]} />
          <meshStandardMaterial color={metal.metal} metalness={0.58} roughness={0.25} />
        </mesh>
      </group>
      <mesh name="dial-hit-target" position={[0, 0, 0.02]}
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
          read(event, !disabled);
          pointer.current = null;
          releasePointer(event.target, event.pointerId);
          gl.domElement.style.cursor = disabled ? '' : 'grab';
        }}
        onPointerCancel={() => { pointer.current = null; gl.domElement.style.cursor = ''; }}
        onLostPointerCapture={() => { pointer.current = null; gl.domElement.style.cursor = ''; }}
        onWheel={event => { if (event.deltaY) step(event.deltaY); }}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial color={metal.accent} transparent opacity={interactionDebugEnabled() ? 0.18 : 0} depthWrite={false} />
      </mesh>
    </group>
    <HardwareLabel position={[0, 0, 0]} fixed>
      <DialFace movement={movement} size={side} />
    </HardwareLabel>
  </group>;
}
