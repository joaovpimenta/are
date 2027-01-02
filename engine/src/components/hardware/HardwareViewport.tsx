import { Canvas, events, useFrame, useThree, type RootStore } from '@react-three/fiber';
import { useLayoutEffect, type ReactNode } from 'react';
import { getCanvasQuality } from '../../core/canvasQuality';
import { usesSoftwareDriver } from './Instrument';
import { clientPointToNdc } from '../../input/coordinates';

function canvasPointerEvents(store: RootStore) {
  const manager = events(store);
  manager.compute = (event, current) => {
    const bounds = current.gl.domElement.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    const point = clientPointToNdc(event.clientX, event.clientY, bounds);
    current.pointer.set(point.x, point.y);
    current.raycaster.setFromCamera(current.pointer, current.camera);
  };
  return manager;
}

function CameraFit() {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.zoom = size.width / 100;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  useFrame(({ gl }) => { gl.domElement.dataset.sceneReady = 'true'; });
  return null;
}

export function HardwareViewport({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  const quality = getCanvasQuality();
  const compact = usesSoftwareDriver();
  const shadow = compact ? 512 : 1024;
  return (
    <Canvas events={canvasPointerEvents} aria-label={ariaLabel} shadows={compact ? 'basic' : 'percentage'} frameloop="demand" orthographic
      camera={{ position: [0, 0, 200], near: 0.1, far: 500 }} dpr={compact ? 1 : quality.dpr}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <directionalLight position={[-65, 92, 125]} castShadow shadow-mapSize={[shadow, shadow]} shadow-radius={2.4}
        shadow-camera-left={-74} shadow-camera-right={74} shadow-camera-top={74} shadow-camera-bottom={-74}
        shadow-camera-near={1} shadow-camera-far={285} shadow-normalBias={0.16} shadow-bias={-0.00024} />
      {children}
      <CameraFit />
    </Canvas>
  );
}
