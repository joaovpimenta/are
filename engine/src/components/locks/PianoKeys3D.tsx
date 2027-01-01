import { RoundedBox } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import * as stylex from '@stylexjs/stylex';
import { getCanvasQuality } from '../../core/canvasQuality';
import { toThreeTheme, type AreTheme } from '../../theme';
import type { Keybed } from './Piano';

const styles = stylex.create({
  depth: { position: 'absolute', inset: 0, pointerEvents: 'none' },
});

type KeysProps = Keybed & { theme: AreTheme; reducedMotion?: boolean };

function Keys({ keys, down, theme, reducedMotion }: KeysProps) {
  const { width, height } = useThree(state => state.size);
  const material = toThreeTheme(theme);
  const unit = width / keys.filter(key => !key.black).length;
  return <>
    <ambientLight intensity={1.2} />
    <directionalLight position={[-4, 4, 7]} intensity={2.3} castShadow={false} />
    <directionalLight position={[3, -2, 6]} intensity={0.42} color={material.metalLight} />
    {keys.map(({ note, black, x }) => {
      const length = height * (black ? 0.59 : 0.96);
      const pressed = down.has(note);
      const angle = pressed && !reducedMotion ? 0.38 : 0.18;
      return <group key={note} position={[(x - 0.5) * width, height / 2, black ? unit * 0.6 : 0]} rotation={[angle, 0, 0]}>
        <RoundedBox args={[unit * (black ? 0.65 : 0.977), length, unit * 0.34]} radius={unit * 0.052}
          smoothness={2} position={[0, -length / 2, 0]}>
          <meshStandardMaterial
            color={pressed ? material.metal : black ? material.face : material.label}
            roughness={black ? 0.27 : 0.39} metalness={0.04}
          />
        </RoundedBox>
      </group>;
    })}
  </>;
}

// The camera maps one world unit to one CSS pixel. Pointer and keyboard targets
// stay in the DOM so a moving key cannot intercept its neighbour's touch.
export function PianoKeys3D(props: KeysProps) {
  return <div {...stylex.props(styles.depth)} aria-hidden="true">
    <Canvas orthographic camera={{ position: [0, 0, 600], zoom: 1 }} frameloop="demand" dpr={getCanvasQuality().dpr}>
      <Keys {...props} />
    </Canvas>
  </div>;
}
