import * as stylex from '@stylexjs/stylex';
import { HardwareViewport } from '../hardware/HardwareViewport';
import { InstrumentBoundary, supportsWebGL } from '../hardware/Instrument';
import { Dial3D } from './Dial3D';
import { door, FlatDial, type DialProps } from './DialFace';

const contents = new URL('./contents.webp', import.meta.url).href;

const styles = stylex.create({
  safe: {
    width: 'min(100%, clamp(300px, 61vh, 470px))', aspectRatio: '1', position: 'relative', minWidth: 0,
    borderRadius: '2%', overflow: 'hidden', containerType: 'inline-size', backgroundColor: 'var(--print-ink)',
    boxShadow: '0 6px 12px #06080466',
  },
  back: { width: '100%', height: '100%', position: 'absolute', inset: 0 },
  cavity: {
    position: 'absolute', inset: '4.6% 7.6% 4.6% 4.6%', overflow: 'hidden', borderRadius: '1%',
    boxShadow: '0 0 0 .5cqw var(--print-ink), 0 0 0 .9cqw var(--object-metal)',
  },
  inside: { width: '115%', height: '116%', position: 'absolute', left: '-7.5%', top: '-8%', objectFit: 'cover' },
  door: { position: 'absolute', inset: 0, transformOrigin: '100% 50%', boxShadow: '-2cqw 0 6cqw #100703a1' },
  motion: { transition: { default: 'transform 720ms 195ms cubic-bezier(.25,.62,.2,1)', '@media (prefers-reduced-motion: reduce)': 'none' } },
  open: { transform: 'perspective(350cqw) rotateY(90deg)', pointerEvents: 'none' },
});

export function SafeDial(props: DialProps) {
  const fallback = <FlatDial {...props} />;
  const open = props.disabled && props.value === (props.target ?? 7);
  return <div {...stylex.props(styles.safe)}>
    <img {...stylex.props(styles.back)} src={door} alt="" draggable={false} />
    {open && <div {...stylex.props(styles.cavity)}>
      <img {...stylex.props(styles.inside)} src={contents} draggable={false}
        alt="Cofre aberto. Uma chave de latão repousa sobre uma carta lacrada." />
    </div>}
    <div {...stylex.props(styles.door, open && !props.reducedMotion && styles.motion, open && styles.open)}>
      <InstrumentBoundary fallback={fallback}>
        {supportsWebGL()
          ? <HardwareViewport ariaLabel="Seletor de cofre 3D" minAspect={1}><Dial3D {...props} /></HardwareViewport>
          : fallback}
      </InstrumentBoundary>
    </div>
  </div>;
}
