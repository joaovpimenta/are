import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';
import type { Mesh } from 'three';
import { beginGesture, isTapGesture, moveGesture, type GestureState, type PointerSample } from '../../input/gesture';
import { interactionDebugEnabled, recordPointerDebug } from '../../input/interactionDebug';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle, toThreeTheme } from '../../theme';
import { HardwareButton } from '../hardware/HardwareButton';
import { HardwareLabel } from '../hardware/HardwareLabel';
import { Beading, AccentRail, PanelInset, PanelScrew, StatusLamp } from '../hardware/HardwareParts';

const styles = stylex.create({
  display: {
    display: 'block', minWidth: 118,
    padding: '6px 12px',
    borderRadius: 7,
    textAlign: 'center',
    color: 'var(--object-text)',
    backgroundColor: 'color-mix(in srgb, var(--object-surface) 90%, black)',
    borderWidth: 1, borderStyle: 'solid', borderColor: 'color-mix(in srgb, var(--object-accent) 24%, transparent)',
    fontFamily: 'Alegreya, Georgia, serif',
    fontWeight: 700,
    fontSize: 17,
    letterSpacing: 4, lineHeight: 1,
    boxShadow: '0 0 24px color-mix(in srgb, var(--object-accent) 14%, transparent)',
    userSelect: 'none',
    pointerEvents: 'none',
  },
});

type KeyButtonProps = {
  label: string;
  position: [number, number, number];
  theme: AreTheme;
  disabled?: boolean;
  reducedMotion?: boolean;
  onPress: (label: string) => void;
};

function pointerSample(event: ThreeEvent<PointerEvent>): PointerSample {
  return {
    pointerId: event.pointerId,
    pointerType: event.nativeEvent.pointerType,
    clientX: event.nativeEvent.clientX,
    clientY: event.nativeEvent.clientY,
  };
}

function KeyButton({ label, position, theme, disabled, reducedMotion = false, onPress }: KeyButtonProps) {
  const mesh = useRef<Mesh>(null);
  const gesture = useRef<GestureState | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const debugHitTargets = interactionDebugEnabled();

  useFrame(({ invalidate }, delta) => {
    if (!mesh.current) return;
    const targetZ = pressed ? -0.08 : hovered ? 0.08 : 0;
    mesh.current.position.z = reducedMotion ? targetZ : mesh.current.position.z + (targetZ - mesh.current.position.z) * Math.min(1, delta * 18);
    if (!reducedMotion && Math.abs(targetZ - mesh.current.position.z) > 0.001) invalidate();
  });

  const debug = (event: ThreeEvent<PointerEvent>) => {
    const target = event.nativeEvent.target;
    if (!(target instanceof Element)) return;
    recordPointerDebug(pointerSample(event), target.getBoundingClientRect(), event.object.name || `keypad-${label}`);
  };

  return (
    <group position={position}>
      <mesh
        name={`keypad-${label}-hit-target`}
        position={[0, 0, 0.21]}
        onPointerEnter={(event) => {
          event.stopPropagation();
          if (!disabled) setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          setPressed(false);
          gesture.current = null;
        }}
        onPointerDown={(event) => {
          if (disabled) return;
          event.stopPropagation();
          gesture.current = beginGesture('press', pointerSample(event));
          setPressed(true);
          debug(event);
        }}
        onPointerMove={(event) => {
          const current = gesture.current;
          if (!current || current.pointerId !== event.pointerId) return;
          const next = moveGesture(current, pointerSample(event));
          gesture.current = next;
          if (next.phase === 'cancelled') setPressed(false);
        }}
        onPointerUp={(event) => {
          const current = gesture.current;
          if (!current || current.pointerId !== event.pointerId) return;
          event.stopPropagation();
          setPressed(false);
          debug(event);
          if (!disabled && isTapGesture(current)) onPress(label);
          gesture.current = null;
        }}
        onPointerCancel={() => {
          setPressed(false);
          gesture.current = null;
        }}
      >
        <boxGeometry args={[0.82, 0.64, 0.26]} />
        <meshBasicMaterial color={theme.accent} transparent opacity={debugHitTargets ? 0.16 : 0} depthWrite={false} />
      </mesh>
      <RoundedBox args={[0.79, 0.61, 0.12]} radius={0.08} smoothness={2} position={[0, 0, 0.01]}>
        <meshStandardMaterial color={theme.metal} metalness={0.45} roughness={0.25} />
      </RoundedBox>
      <RoundedBox ref={mesh} args={[0.72, 0.54, 0.22]} radius={0.07} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial
          color={hovered ? theme.surfaceRaised : label === 'C' ? theme.accentSoft : theme.surface}
          emissive={theme.accent}
          emissiveIntensity={hovered ? 0.35 : 0.06}
          metalness={0.18}
          roughness={0.28}
        />
      </RoundedBox>
      <HardwareButton position={[0, 0, 0.21]} theme={theme} label={label} disabled={disabled}
        onHover={setHovered} onDepress={setPressed} onPress={() => onPress(label)}>{label}</HardwareButton>
    </group>
  );
}

type Keypad3DProps = {
  value: string;
  status: 'idle' | 'typing' | 'error' | 'solved';
  theme: AreTheme;
  onDigit: (digit: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  reducedMotion?: boolean;
};

const keys = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', 'OK'],
];

export function Keypad3D({ value, status, theme, onDigit, onClear, onSubmit, reducedMotion = false }: Keypad3DProps) {
  const root = useRef<Mesh>(null);
  const palette = toThreeTheme(theme);

  useFrame(({ clock, invalidate }) => {
    if (!root.current) return;
    const shake = status === 'error' && !reducedMotion ? Math.sin(clock.elapsedTime * 55) * 0.045 : 0;
    root.current.rotation.z = shake;
    if (status === 'error' && !reducedMotion) invalidate();
  });

  const accent = status === 'solved' ? theme.success : status === 'error' ? theme.danger : theme.accent;

  return (
    <group rotation={[-0.08, 0.08, 0]}>
      <Beading width={3.7} height={4.55} z={-0.012} palette={palette} />
      <RoundedBox ref={root} args={[3.7, 4.55, 0.42]} radius={0.2} smoothness={5} position={[0, 0, -0.24]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.housing} metalness={0.24} roughness={0.43} />
      </RoundedBox>
      <PanelScrew position={[-1.53, 1.95, 0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[1.53, 1.95, 0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[-1.53, -1.95, 0.02]} palette={palette} scale={0.8} />
      <PanelScrew position={[1.53, -1.95, 0.02]} palette={palette} scale={0.8} />
      <StatusLamp palette={palette} position={[1.35, 1.5, 0.06]} color={accent} active={status !== 'idle'} scale={0.72} />
      <PanelInset position={[0, -0.25, 0.01]} size={[3.2, 3.1, 0.1]} palette={palette} />
      <PanelInset position={[0, 1.5, 0.02]} size={[2.68, 0.62, 0.12]} palette={palette} accent />
      <AccentRail position={[-1.55, -0.2, 0.12]} length={3.18} palette={palette} vertical />
      <AccentRail position={[1.55, -0.2, 0.12]} length={3.18} palette={palette} vertical />

      <HardwareLabel position={[0, 1.5, 0.15]} distanceFactor={5.6}>
        <output {...stylex.props(styles.display)} aria-label="Código digitado" style={toObjectThemeStyle(theme)}>{value || '----'}</output>
      </HardwareLabel>

      {keys.flatMap((row, rowIndex) => row.map((label, colIndex) => {
        const x = (colIndex - 1) * 0.9;
        const y = 0.72 - rowIndex * 0.72;
        const handler = label === 'C' ? onClear : label === 'OK' ? onSubmit : () => onDigit(label);
        return <KeyButton key={label} label={label} position={[x, y, 0.07]} theme={theme} disabled={status === 'solved'} reducedMotion={reducedMotion} onPress={handler} />;
      }))}

      <pointLight position={[0, 1.5, 1.2]} color={accent} intensity={status === 'idle' ? 0.45 : 1.05} distance={5} />
    </group>
  );
}
