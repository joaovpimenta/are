import * as stylex from '@stylexjs/stylex';
import { Component, useState, type ReactNode } from 'react';
import { book } from '../folio/Book';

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

const styles = stylex.create({
  surface: { position: 'relative', width: '100%', minWidth: 0 },
  alternative: { width: 'min(100%, 480px)', justifyItems: 'center', textAlign: 'center', marginInline: 'auto' },
  message: { margin: 0, fontSize: 16 },
  shortcut: {
    position: 'absolute', insetBlockStart: 0, insetInlineStart: 0, zIndex: 5,
    ':not(:focus)': { clipPath: 'inset(50%)', pointerEvents: 'none' },
  },
});

export function Instrument({ children, alternative }: { children: ReactNode; alternative: ReactNode }) {
  const [supported] = useState(supportsWebGL);
  const [plain, setPlain] = useState(false);
  const fallback = <section {...stylex.props(book.paper, book.note, styles.alternative)} aria-label="Controles alternativos acessíveis">
    {!plain && <p {...stylex.props(styles.message)} role="status">A visualização 3D não está disponível. Use os controles abaixo.</p>}
    {alternative}
  </section>;
  if (!supported) return fallback;
  return <InstrumentBoundary fallback={fallback}>
    <div {...stylex.props(styles.surface)}>
      <button {...stylex.props(book.plate, !plain && styles.shortcut)} type="button" onClick={() => setPlain(value => !value)}>
        {plain ? 'Voltar ao objeto' : 'Usar controles alternativos acessíveis'}
      </button>
      {plain ? fallback : children}
    </div>
  </InstrumentBoundary>;
}
