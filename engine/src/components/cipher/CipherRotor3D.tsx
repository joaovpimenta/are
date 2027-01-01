import { RoundedBox } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';
import { beginGesture, isTapGesture, moveGesture, type GestureState, type PointerSample } from '../../input/gesture';
import { interactionDebugEnabled, recordPointerDebug } from '../../input/interactionDebug';
import type { AreTheme, ThreeTheme } from '../../theme';
import { toObjectThemeStyle, toThreeTheme } from '../../theme';
import { HardwareButton } from '../hardware/HardwareButton';
import { HardwareLabel } from '../hardware/HardwareLabel';
import { Beading, AccentRail, PanelInset, PanelScrew, StatusLamp } from '../hardware/HardwareParts';

const styles = stylex.create({
  readout: {
    display: 'grid', placeItems: 'center', width: 39, height: 39, borderWidth: 1, borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 28%, transparent)', borderRadius: '50%',
    color: 'var(--print-ink)', backgroundColor: 'var(--print-light)',
    fontFamily: 'Alegreya, Georgia, serif', fontSize: 24, fontWeight: 950,
    pointerEvents: 'none', userSelect: 'none', fontVariantNumeric: 'lining-nums tabular-nums',
  },
});

type RotorProps = {
  index: number;
  value: number;
  palette: ThreeTheme;
  theme: AreTheme;
  disabled: boolean;
  onStep: (index: number, direction: number) => void;
};

function pointerSample(event: ThreeEvent<PointerEvent>): PointerSample {
  return { pointerId: event.pointerId, pointerType: event.nativeEvent.pointerType, clientX: event.nativeEvent.clientX, clientY: event.nativeEvent.clientY };
}

function Rotor({ index, value, palette, theme, disabled, onStep }: RotorProps) {
  const [hovered, setHovered] = useState<1 | -1 | 0>(0);
  const gestures = useRef<Record<number, GestureState | null>>({ 1: null, [-1]: null });
  const x = (index - 1) * 1.2;
  const debugHitTargets = interactionDebugEnabled();

  const handlers = (direction: 1 | -1) => ({
    onPointerEnter: (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); if (!disabled) setHovered(direction); },
    onPointerLeave: () => { setHovered(0); gestures.current[direction] = null; },
    onPointerDown: (event: ThreeEvent<PointerEvent>) => {
      if (disabled) return;
      event.stopPropagation();
      gestures.current[direction] = beginGesture('press', pointerSample(event));
      const target = event.nativeEvent.target;
      if (target instanceof Element) recordPointerDebug(pointerSample(event), target.getBoundingClientRect(), event.object.name || `cipher-${index}-${direction}`);
    },
    onPointerMove: (event: ThreeEvent<PointerEvent>) => {
      const current = gestures.current[direction];
      if (!current || current.pointerId !== event.pointerId) return;
      gestures.current[direction] = moveGesture(current, pointerSample(event));
    },
    onPointerUp: (event: ThreeEvent<PointerEvent>) => {
      const current = gestures.current[direction];
      if (!current || current.pointerId !== event.pointerId) return;
      event.stopPropagation();
      if (!disabled && isTapGesture(current)) onStep(index, direction);
      gestures.current[direction] = null;
    },
    onPointerCancel: () => { gestures.current[direction] = null; },
  });

  return (
    <group position={[x, -0.05, 0.04]}>
      <RoundedBox args={[0.92, 1.95, 0.32]} radius={0.1} smoothness={4}><meshStandardMaterial color={palette.face} metalness={0.72} roughness={0.25} /></RoundedBox>
      {[-1, 1].map(side => <group key={side} position={[side * 0.39, 0, 0.17]}>
        <AccentRail vertical length={1.7} position={[0, 0, 0]} palette={palette} />
      </group>)}
      <mesh position={[0, 0, 0.18]}>
        <torusGeometry args={[0.34, 0.032, 12, 32]} />
        <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.22} metalness={0.72} roughness={0.24} />
      </mesh>
      <mesh name={`cipher-${index + 1}-increase-hit-target`} position={[0, 0.72, 0.31]} {...handlers(1)}>
        <boxGeometry args={[0.62, 0.5, 0.28]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={debugHitTargets ? 0.16 : 0} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.72, 0.23]}><coneGeometry args={[0.2, 0.3, 3]} /><meshStandardMaterial color={hovered === 1 ? palette.accent : palette.metal} emissive={palette.accent} emissiveIntensity={hovered === 1 ? 0.35 : 0.02} /></mesh>
      <mesh name={`cipher-${index + 1}-decrease-hit-target`} position={[0, -0.72, 0.31]} {...handlers(-1)}>
        <boxGeometry args={[0.62, 0.5, 0.28]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={debugHitTargets ? 0.16 : 0} depthWrite={false} />
      </mesh>
      <mesh position={[0, -0.72, 0.23]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.2, 0.3, 3]} /><meshStandardMaterial color={hovered === -1 ? palette.accent : palette.metal} emissive={palette.accent} emissiveIntensity={hovered === -1 ? 0.35 : 0.02} /></mesh>
      {([1, -1] as const).map(direction => <HardwareButton key={direction}
        position={[0, direction * 0.72, 0.31]} theme={theme} disabled={disabled}
        label={`${direction === 1 ? 'Aumentar' : 'Diminuir'} rotor ${index + 1}`}
        onHover={inside => setHovered(inside ? direction : 0)} onPress={() => onStep(index, direction)} />)}
      <HardwareLabel position={[0, 0, 0.23]} distanceFactor={6}><output aria-label={`Rotor ${index + 1}`} {...stylex.props(styles.readout)} style={toObjectThemeStyle(theme)}>{value}</output></HardwareLabel>
    </group>
  );
}

type CipherRotor3DProps = {
  values: readonly number[];
  solution?: readonly number[];
  theme: AreTheme;
  disabled?: boolean;
  onStep: (index: number, direction: number) => void;
};

export function CipherRotor3D({ values, solution, theme, disabled = false, onStep }: CipherRotor3DProps) {
  const palette = toThreeTheme(theme);
  const solved = solution ? values.length === solution.length && values.every((value, index) => value === solution[index]) : false;
  const isDisabled = disabled || solved;

  return (
    <group>
      <Beading width={4.75} height={3.35} z={-0.06} palette={palette} />
      <RoundedBox args={[4.75, 3.35, 0.5]} radius={0.22} smoothness={5} position={[0, 0, -0.34]} castShadow receiveShadow><meshStandardMaterial color={palette.housing} metalness={0.24} roughness={0.43} /></RoundedBox>
      <RoundedBox args={[3.85, 2.45, 0.16]} radius={0.12} smoothness={4} position={[0, -0.05, -0.03]}><meshStandardMaterial color={palette.metalDark} metalness={0.52} roughness={0.2} /></RoundedBox>
      <PanelScrew position={[-2.04, 1.35, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[2.04, 1.35, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[-2.04, -1.35, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[2.04, -1.35, -0.02]} palette={palette} scale={0.8} />
      <PanelInset position={[0, -0.05, -0.14]} size={[3.92, 2.52, 0.12]} palette={palette} />
      <AccentRail position={[-2.04, 0, 0.08]} length={2.18} palette={palette} vertical />
      <AccentRail position={[2.04, 0, 0.08]} length={2.18} palette={palette} vertical />
      {values.slice(0, 3).map((value, index) => <Rotor key={index} index={index} value={value} palette={palette} theme={theme} disabled={isDisabled} onStep={onStep} />)}
      <StatusLamp palette={palette} position={[1.82, 1.02, 0.02]} color={solved ? palette.success : palette.warning} active={solved} scale={0.78} />
      <pointLight position={[0, 0.5, 1.3]} color={solved ? palette.success : palette.accent} intensity={solved ? 0.78 : 0.25} distance={4} />
    </group>
  );
}
