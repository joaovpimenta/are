import { Canvas, events, useFrame, useThree, type RootStore } from '@react-three/fiber';
import { useLayoutEffect, type ReactNode } from 'react';
import { getCanvasQuality } from '../../core/canvasQuality';
import { clientPointToNdc } from '../../input/coordinates';

function canvasPointerEvents(store: RootStore) {
  const manager = events(store);
  manager.compute = (event, current) => {
    const bounds = current.gl.domElement.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    // HTML legends can become the event target. Their offsetX/Y are not
    // canvas coordinates, so project the viewport point against the canvas.
    const point = clientPointToNdc(event.clientX, event.clientY, bounds);
    current.pointer.set(point.x, point.y);
    current.raycaster.setFromCamera(current.pointer, current.camera);
  };
  return manager;
}

function CameraFit({ cameraZ, minAspect }: { cameraZ: number; minAspect: number }) {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    // Preserve the artifact's full width on narrow portrait screens.
    camera.position.z = cameraZ * Math.max(1, minAspect / (size.width / Math.max(1, size.height)));
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, cameraZ, minAspect, size.width, size.height, invalidate]);
  useFrame(({ gl }) => { gl.domElement.dataset.sceneReady = 'true'; });
  return null;
}

export function HardwareViewport({ children, ariaLabel, cameraZ = 7.5, minAspect = 1.1 }: { children: ReactNode; ariaLabel: string; cameraZ?: number; minAspect?: number }) {
  const quality = getCanvasQuality();
  return (
    <Canvas events={canvasPointerEvents} aria-label={ariaLabel} shadows="percentage" frameloop="demand" camera={{ position: [0, 0.12, cameraZ], fov: 38 }} dpr={quality.dpr} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <ambientLight intensity={1.22} />
      <directionalLight position={[4, 6, 7]} intensity={2.2} castShadow />
      <directionalLight position={[-5, 1, 4]} intensity={0.72} />
      <hemisphereLight color="#fff2cc" groundColor="#703817" intensity={0.7} />
      {children}
      <CameraFit cameraZ={cameraZ} minAspect={minAspect} />
    </Canvas>
  );
}
