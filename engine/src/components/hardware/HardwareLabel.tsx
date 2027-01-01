import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as stylex from '@stylexjs/stylex';
import { useCallback, type ComponentProps } from 'react';

const styles = stylex.create({
  projection: { pointerEvents: 'none', width: 'max-content', userSelect: 'none' },
});

export function HardwareLabel({ distanceFactor = 6, fixed, ...props }: Omit<ComponentProps<typeof Html>, 'ref'> & { fixed?: boolean }) {
  const invalidate = useThree(state => state.invalidate);
  const height = useThree(state => state.size.height);
  const projectLabel = useCallback((node: HTMLDivElement | null) => {
    if (node) invalidate();
  }, [invalidate]);

  // Project the anchor directly into canvas pixels. Using a second CSS perspective
  // can shift a label away from the hit mesh when the canvas changes size.
  return <Html {...props} center transform={false} ref={projectLabel}
    wrapperClass={stylex.props(styles.projection).className}
    distanceFactor={fixed ? undefined : distanceFactor * height / 400} zIndexRange={[4, 1]} />;
}
