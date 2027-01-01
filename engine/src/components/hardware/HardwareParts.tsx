import { RoundedBox } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import type { ThreeTheme } from '../../theme';

type Position = ThreeElements['group']['position'];
type Size = [number, number, number];

export function PanelInset({
  position,
  size,
  palette,
  accent = false,
  radius = 0.1,
}: {
  position: Position;
  size: Size;
  palette: ThreeTheme;
  accent?: boolean;
  radius?: number;
}) {
  const [width, height, depth] = size;
  return (
    <group position={position}>
      <RoundedBox args={[width + 0.12, height + 0.12, Math.max(0.1, depth)]} radius={radius + 0.025} smoothness={4} position={[0, 0, -0.035]}>
        <meshStandardMaterial color={palette.metalDark} metalness={0.48} roughness={0.25} />
      </RoundedBox>
      <RoundedBox args={size} radius={radius} smoothness={4} position={[0, 0, 0.035]}>
        <meshStandardMaterial
          color={accent ? palette.accentSoft : palette.face}
          emissive={palette.accent}
          emissiveIntensity={accent ? 0.12 : 0.025}
          metalness={accent ? 0.38 : 0.62}
          roughness={accent ? 0.42 : 0.34}
        />
      </RoundedBox>
    </group>
  );
}

export function AccentRail({
  position,
  length,
  palette,
  vertical = false,
}: {
  position: Position;
  length: number;
  palette: ThreeTheme;
  vertical?: boolean;
}) {
  return (
    <RoundedBox
      args={vertical ? [0.055, length, 0.055] : [length, 0.055, 0.055]}
      radius={0.025}
      smoothness={3}
      position={position}
    >
      <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.72} metalness={0.48} roughness={0.3} />
    </RoundedBox>
  );
}

export function PanelScrew({ position, palette, scale = 1 }: { position: Position; palette: ThreeTheme; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.07, 20]} />
        <meshStandardMaterial color={palette.metalLight} metalness={0.48} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.041]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.15, 0.025, 0.02]} />
        <meshStandardMaterial color={palette.metalDark} metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function StatusLamp({
  palette,
  position,
  color,
  active,
  scale = 1,
}: {
  position: Position;
  palette: ThreeTheme;
  color: string;
  active: boolean;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
        <meshStandardMaterial color={palette.metalDark} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.062]}>
        <torusGeometry args={[0.105, 0.018, 12, 24]} />
        <meshStandardMaterial color={active ? color : palette.metal} metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.083]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.075, 0.035, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 2.2 : 0.08} roughness={0.25} />
      </mesh>
      {active ? <pointLight position={[0, 0, 0.28]} color={color} intensity={0.65} distance={1.8} /> : null}
    </group>
  );
}

// Brass inlay just above the front face. No geometry crosses the input plane.
export function Beading({ width, height, z, palette }: {
  width: number; height: number; z: number; palette: ThreeTheme;
}) {
  return <group position={[0, 0, z]}>
    {[-1, 1].map(side => <group key={side}>
      <AccentRail position={[0, side * (height / 2 - 0.12), 0]} palette={palette} length={width - 0.58} />
      <AccentRail position={[side * (width / 2 - 0.12), 0, 0]} palette={palette} length={height - 0.58} vertical />
    </group>)}
  </group>;
}
