import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import type { LockDefinition } from '../../mechanisms/locks';
import { toObjectThemeStyle, type AreTheme } from '../../theme';
import { Apparatus } from '../hardware/Apparatus';
import { Piano } from './Piano';
import { Keypad3D } from '../keypad/Keypad3D';
import { Compass, Pins } from './Navigation';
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
  object: { width: 'min(100%, 458px)', justifySelf: 'center', containerType: 'inline-size' },
});

function Face(props: FaceProps) {
  switch (props.definition.kind) {
    case 'numeric': return <Keypad3D {...props} value={props.text} onDigit={props.onChoose}
      status={props.status === 'pending' ? 'idle' : props.status === 'active' ? 'typing' : props.status} />;
    case 'musical': return <Piano {...props} />;
    case 'direction':
    case 'compass': return <Compass {...props} />;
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

export function LockObject3D(props: LockObject3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { rootMargin: '100px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={host} {...stylex.props(styles.object)} style={toObjectThemeStyle(props.theme)} data-three-lock={props.definition.kind}>
    <Apparatus label="Instrumento" active={visible}>{flat => <Face {...props} flat={flat} />}</Apparatus>
  </div>;
}
