import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { beginGesture, isTapGesture, moveGesture, type GestureState, type PointerSample } from '../../input/gesture';
import { interactionDebugEnabled, recordPointerDebug } from '../../input/interactionDebug';
import type { AreTheme, ThreeTheme } from '../../theme';
import { toObjectThemeStyle, toThreeTheme } from '../../theme';
import { HardwareButton } from '../hardware/HardwareButton';
import { HardwareLabel } from '../hardware/HardwareLabel';
import { Beading, AccentRail, PanelInset, PanelScrew, StatusLamp } from '../hardware/HardwareParts';

const styles = stylex.create({
  label: {
    minWidth: 52,
    color: 'var(--object-muted)',
    fontFamily: 'Alegreya, Georgia, serif',
    fontSize: 17,
    fontWeight: 900,
    letterSpacing: 1.4,
    textAlign: 'center',
    pointerEvents: 'none',
    userSelect: 'none',
  },
});

type LeverProps = {
  index: number;
  label: string;
  value: boolean;
  palette: ThreeTheme;
  theme: AreTheme;
  reducedMotion: boolean;
  disabled: boolean;
  onToggle: (index: number) => void;
};

function pointerSample(event: ThreeEvent<PointerEvent>): PointerSample {
  return { pointerId: event.pointerId, pointerType: event.nativeEvent.pointerType, clientX: event.nativeEvent.clientX, clientY: event.nativeEvent.clientY };
}

function Lever({ index, label, value, palette, theme, reducedMotion, disabled, onToggle }: LeverProps) {
  const lever = useRef<Group>(null);
  const gesture = useRef<GestureState | null>(null);
  const [hovered, setHovered] = useState(false);
  const debugHitTargets = interactionDebugEnabled();

  useFrame(({ invalidate }, delta) => {
    if (!lever.current) return;
    const target = value ? -0.62 : 0.62;
    lever.current.rotation.x = reducedMotion ? target : lever.current.rotation.x + (target - lever.current.rotation.x) * Math.min(1, delta * 15);
    if (!reducedMotion && Math.abs(target - lever.current.rotation.x) > 0.001) invalidate();
  });

  const debug = (event: ThreeEvent<PointerEvent>) => {
    const target = event.nativeEvent.target;
    if (target instanceof Element) recordPointerDebug(pointerSample(event), target.getBoundingClientRect(), event.object.name || `lever-${label}`);
  };

  return (
    <group position={[(index - 1.5) * 1.08, 0, 0.08]}>
      <RoundedBox args={[0.76, 1.55, 0.18]} radius={0.08} smoothness={3} position={[0, 0, -0.02]}>
        <meshStandardMaterial color={palette.face} metalness={0.68} roughness={0.34} />
      </RoundedBox>
      <StatusLamp palette={palette} position={[0, -0.63, 0.16]} color={palette.accent} active={value} scale={0.42} />
      <mesh
        name={`lever-${label}-hit-target`}
        position={[0, 0.35, 0.48]}
        onPointerEnter={(event) => { event.stopPropagation(); if (!disabled) setHovered(true); }}
        onPointerLeave={() => { setHovered(false); gesture.current = null; }}
        onPointerDown={(event) => {
          if (disabled) return;
          event.stopPropagation();
          gesture.current = beginGesture('press', pointerSample(event));
          debug(event);
        }}
        onPointerMove={(event) => {
          const current = gesture.current;
          if (!current || current.pointerId !== event.pointerId) return;
          gesture.current = moveGesture(current, pointerSample(event));
        }}
        onPointerUp={(event) => {
          const current = gesture.current;
          if (!current || current.pointerId !== event.pointerId) return;
          event.stopPropagation();
          debug(event);
          if (!disabled && isTapGesture(current)) onToggle(index);
          gesture.current = null;
        }}
        onPointerCancel={() => { gesture.current = null; }}
      >
        <boxGeometry args={[0.82, 1.74, 0.66]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={debugHitTargets ? 0.14 : 0} depthWrite={false} />
      </mesh>
      <group ref={lever} rotation={[0.62, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.2, 28]} />
          <meshStandardMaterial color={palette.metalDark} metalness={0.55} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.42, 0.28]}>
          <cylinderGeometry args={[0.085, 0.085, 0.92, 20]} />
          <meshStandardMaterial color={hovered ? palette.metalLight : palette.metal} metalness={0.54} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.87, 0.55]}>
          <sphereGeometry args={[0.225, 24, 24]} />
          <meshStandardMaterial color={value ? palette.accent : palette.accentSoft} emissive={palette.accent} emissiveIntensity={value ? 0.35 : 0.02} metalness={0.22} roughness={0.24} />
        </mesh>
      </group>
      <HardwareButton position={[0, 0, 0.42]} theme={theme} label={`Alavanca ${label}: ${value ? 'ligada' : 'desligada'}`}
        disabled={disabled} pressed={value} onHover={setHovered} onPress={() => onToggle(index)} />
      <HardwareLabel position={[0, -1.12, 0.12]} distanceFactor={6}>
        <span {...stylex.props(styles.label)} style={toObjectThemeStyle(theme)}>{label}</span>
      </HardwareLabel>
    </group>
  );
}

type LeverConsole3DProps = {
  values: readonly boolean[];
  labels?: readonly string[];
  solution?: readonly boolean[];
  theme: AreTheme;
  reducedMotion?: boolean;
  disabled?: boolean;
  onToggle: (index: number) => void;
};

export function LeverConsole3D({ values, labels = ['N', 'E', 'S', 'W'], solution, theme, reducedMotion = false, disabled = false, onToggle }: LeverConsole3DProps) {
  const palette = toThreeTheme(theme);
  const solved = solution ? values.length === solution.length && values.every((value, index) => value === solution[index]) : false;
  const isDisabled = disabled || solved;

  return (
    <group>
      <Beading width={5.35} height={3.2} z={-0.09} palette={palette} />
      <RoundedBox args={[5.35, 3.2, 0.46]} radius={0.2} smoothness={5} position={[0, 0, -0.34]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.housing} metalness={0.24} roughness={0.43} />
      </RoundedBox>
      <PanelScrew position={[-2.3, 1.3, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[2.3, 1.3, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[-2.3, -1.3, -0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[2.3, -1.3, -0.02]} palette={palette} scale={0.8} />
      <PanelInset position={[0, 0, -0.13]} size={[4.72, 2.58, 0.12]} palette={palette} />
      <AccentRail position={[0, 1.05, 0.08]} length={4.12} palette={palette} />
      <AccentRail position={[0, -1.34, 0.08]} length={4.12} palette={palette} />
      {values.slice(0, 4).map((value, index) => <Lever key={index} index={index} label={labels[index] ?? 'L' + (index + 1)} value={value} palette={palette} theme={theme} reducedMotion={reducedMotion} disabled={isDisabled} onToggle={onToggle} />)}
      <StatusLamp palette={palette} position={[2.1, 0.95, 0.02]} color={solved ? palette.success : palette.warning} active={solved} scale={0.78} />
      <pointLight position={[0, 0.6, 1.4]} color={solved ? palette.success : palette.accent} intensity={solved ? 0.75 : 0.22} distance={4} />
    </group>
  );
}
