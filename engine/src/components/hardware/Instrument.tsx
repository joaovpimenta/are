import { Component, type ReactNode } from 'react';

let webglSupported: boolean | undefined;
let softwareDriver = false;
export function supportsWebGL() {
  if (typeof document === 'undefined' || typeof WebGL2RenderingContext === 'undefined') return false;
  if (webglSupported !== undefined) return webglSupported;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    webglSupported = context !== null;
    // WebGL backed by software still supports depth, lighting and raycasts.
    // Reduce the shadow pass and fragment cost, keeping that interaction path.
    const info = context?.getExtension('WEBGL_debug_renderer_info');
    if (info && context) softwareDriver = /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(
      context.getParameter(info.UNMASKED_RENDERER_WEBGL),
    );
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { webglSupported = false; }
  return webglSupported;
}

export function usesSoftwareDriver() {
  return supportsWebGL() && softwareDriver;
}

export class InstrumentBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { unavailable: boolean }> {
  state = { unavailable: false };
  static getDerivedStateFromError() { return { unavailable: true }; }
  render() { return this.state.unavailable ? this.props.fallback : this.props.children; }
}
