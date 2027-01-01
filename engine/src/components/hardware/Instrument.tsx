import { Component, type ReactNode } from 'react';

let webglSupported: boolean | undefined;
export function supportsWebGL() {
  if (typeof document === 'undefined' || typeof WebGL2RenderingContext === 'undefined') return false;
  if (webglSupported !== undefined) return webglSupported;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    webglSupported = context !== null;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { webglSupported = false; }
  return webglSupported;
}

export class InstrumentBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { unavailable: boolean }> {
  state = { unavailable: false };
  static getDerivedStateFromError() { return { unavailable: true }; }
  render() { return this.state.unavailable ? this.props.fallback : this.props.children; }
}
