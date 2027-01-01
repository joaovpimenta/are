import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import type { LockDefinition } from '../../mechanisms/locks';
import { toObjectThemeStyle, type AreTheme } from '../../theme';
import { Apparatus } from '../hardware/Apparatus';
import { art, Picture } from '../hardware/Art';
import { InstrumentBoundary, supportsWebGL } from '../hardware/Instrument';
import { Piano } from './Piano';
import { PianoKeys3D } from './PianoKeys3D';
import { Keypad3D } from '../keypad/Keypad3D';
import { Compass, Chest, Pins } from './Navigation';
import { Windows, Register, Palette } from './Collections';
import { Correspondence, Survey } from './Documents';

export type LockVisualStatus = 'pending' | 'active' | 'solved' | 'error';

export type LockObject3DProps = {
  heading: number | null;
  definition: LockDefinition;
  theme: AreTheme;
  status: LockVisualStatus;
  text: string;
  secondaryText: string;
  sequence: readonly string[];
  coordinates: string;
  options: readonly string[];
  reducedMotion?: boolean;
  onChoose: (value: string) => void;
  onTextChange: (value: string) => void;
  onSecondaryTextChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onVirtualPoint: (horizontal: number, vertical: number) => void;
  onReadDeviceLocation: () => void;
  onSelectTestLocation: () => void;
};

export type FaceProps = LockObject3DProps & { flat: boolean };

const styles = stylex.create({
  piano: { width: 'min(100%, 640px)', justifySelf: 'center' },
  object: { width: 'min(100%, 458px)', justifySelf: 'center', containerType: 'inline-size' },
  well: { position: 'relative', aspectRatio: '1', overflow: 'hidden', backgroundColor: 'var(--print-ink)', borderRadius: '2%' },
  treasure: { position: 'absolute', inset: '3%', boxShadow: '0 0 0 1cqw var(--object-metal), 0 0 0 2cqw #361603' },
  lid: { position: 'absolute', inset: 0, transformOrigin: '50% 0' },
  reveal: { transform: 'perspective(250cqw) rotateX(90deg)', pointerEvents: 'none' },
  swing: { transition: { default: 'transform 680ms 120ms cubic-bezier(.22,.6,.22,1)', '@media (prefers-reduced-motion: reduce)': 'none' } },
  catch: { width: '91%', marginInline: 'auto', padding: '5px 8px 8px', display: 'flex', alignItems: 'center',
    backgroundImage: 'linear-gradient(#190805, #602917 28%, #451d12 90%, #200e08)', borderRadius: '0 0 10px 10px',
    boxShadow: '0 4px 7px #0d090780, inset 0 -3px 0 #9b713c', gap: 6 },
  thumb: { borderRadius: '50%', width: 46, height: 46, fontSize: 28, ':active': { transform: 'translateY(2px)' } },
  reset: { width: '52%', marginInline: 'auto', fontSize: 14, borderRadius: 5 },
  bolt: { flexGrow: 1, height: 46, fontSize: 'clamp(15px, 4.7cqw, 22px)', gap: 5, display: 'flex', justifyContent: 'space-around',
    borderRadius: 6, ':active': { transform: 'translateX(4px)' } },
  groove: { width: '12%', height: '65%', backgroundImage: 'repeating-linear-gradient(90deg,#733d13 0 2px,#f5cf7b 2px 4px)' },
  open: { color: 'var(--print-light)', backgroundImage: 'linear-gradient(#184a37,#09261d)' },
  refused: { color: 'var(--print-light)', backgroundImage: 'linear-gradient(#982c21,#421509)' },
});

function Face(props: FaceProps) {
  switch (props.definition.kind) {
    case 'numeric': return <Keypad3D {...props} value={props.text} onDigit={props.onChoose}
      status={props.status === 'pending' ? 'idle' : props.status === 'active' ? 'typing' : props.status} />;
    case 'compass': return <Compass {...props} />;
    case 'direction': return <Chest {...props} />;
    case 'pattern': return <Pins {...props} />;
    case 'colors': return <Palette {...props} />;
    case 'switches':
    case 'ordered-switches': return <Windows {...props} />;
    case 'grid-4x4':
    case 'grid-5x5': return <Register {...props} />;
    case 'login':
    case 'password': return <Correspondence {...props} />;
    default: return <Survey {...props} />;
  }
}

const verbs: Record<string, string> = {
  pattern: 'Selar a rota', direction: 'Abrir o baú', colors: 'Lacrar', compass: 'Seguir o rumo',
  switches: 'Tocar a campainha', 'ordered-switches': 'Tocar a campainha',
  'grid-4x4': 'Abrir a janela', 'grid-5x5': 'Carimbar',
  'real-geolocation': 'Fixar a posição', 'virtual-geolocation': 'Fixar a posição',
};
export function LockObject3D(props: LockObject3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { rootMargin: '100px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (props.definition.kind === 'musical') {
    return <div ref={host} {...stylex.props(styles.piano)} style={toObjectThemeStyle(props.theme)} data-three-lock="musical">
      <InstrumentBoundary fallback={<Piano {...props} />}>
        <Piano {...props} renderDepth={visible && supportsWebGL()
          ? keys => <PianoKeys3D {...keys} theme={props.theme} reducedMotion={props.reducedMotion} />
          : undefined} />
      </InstrumentBoundary>
    </div>;
  }

  const { status, definition: { kind } } = props;
  const open = status === 'solved';
  const face = <Apparatus label="Instrumento" active={visible}>{flat => <Face {...props} flat={flat} />}</Apparatus>;
  return <div ref={host} {...stylex.props(styles.object)} style={toObjectThemeStyle(props.theme)} data-three-lock={kind}>
    {kind === 'direction' ? <div {...stylex.props(styles.well)}>
      {open && <div {...stylex.props(styles.treasure)} role="img" aria-label="Baú aberto. A carta de navegação está sob a tampa.">
        <Picture name="city" size="laid" />
      </div>}
      <div {...stylex.props(styles.lid, open && styles.reveal, open && !props.reducedMotion && styles.swing)}>{face}</div>
    </div> : face}
    {verbs[kind] && <div {...stylex.props(styles.catch)}>
      <button {...stylex.props(art.control, art.raised, styles.thumb, kind === 'compass' && styles.reset)}
        type="button" aria-label="Limpar" title="Limpar" disabled={open} onClick={props.onClear}>{kind === 'compass' ? 'LIMPAR' : '↶'}</button>
      {kind !== 'compass' && <button {...stylex.props(art.control, art.raised, styles.bolt, open && styles.open, status === 'error' && styles.refused)}
        type="button" aria-label="Validar" aria-description={verbs[kind]} disabled={open} onClick={props.onSubmit}>
        <span {...stylex.props(styles.groove)} />{open ? 'Aberto' : verbs[kind]}<span {...stylex.props(styles.groove)} />
      </button>}
    </div>}
  </div>;
}
