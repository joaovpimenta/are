import type { ReactNode } from 'react';
import { HardwareViewport } from '@are/engine/components/hardware/HardwareViewport';

export function HardwareCanvas({ children, cameraZ = 7.5, ariaLabel, minAspect }: { children: ReactNode; cameraZ?: number; minAspect?: number; ariaLabel: string }) {
  return <HardwareViewport ariaLabel={ariaLabel} cameraZ={cameraZ} minAspect={minAspect}>{children}</HardwareViewport>;
}
