import * as stylex from '@stylexjs/stylex';

type Sample = 'keypad' | 'dial' | 'levers' | 'cipher' | 'tuner' | 'direction' | 'sequence' | 'switches';
export type Plate = `${Sample}-sample` | 'adder' | 'radio' | 'wheels' | 'rails' | 'compass' | 'telegram' | 'tray' | 'journal'
  | 'writer' | 'house' | 'pins' | 'chest' | 'key' | 'film' | 'map' | 'seal' | 'ticker' | 'lens' | 'city' | 'sextant' | 'stamp';

// The shared stylesheet has a stable URL at any deployment prefix or route depth.
export function objectArt(name: Plate) {
  const base = typeof document !== 'undefined' && document.querySelector<HTMLLinkElement>('link[href$="folio/base.css"]')?.href;
  return base ? new URL('objects/' + name + '.webp', base).href : '/folio/objects/' + name + '.webp';
}

export const art = stylex.create({
  photo: { width: '100%', display: 'block', aspectRatio: '1', objectFit: 'cover', borderRadius: 4, userSelect: 'none', pointerEvents: 'none' },
  sample: { width: '100%', maxWidth: 120, boxShadow: '0 3px 5px #31170655' },
  portrait: { width: 'clamp(70px, 20vw, 104px)', boxShadow: '0 3px 6px #35180752' },
  full: { width: 'min(100%, 430px)', justifySelf: 'center', marginBlock: 10 },
  stamp: { width: 'min(46%, 154px)', boxShadow: '0 3px 6px #35180752' },
  laid: { position: 'absolute', inset: 0, height: '100%' },
  fly: { transition: { default: 'transform var(--print-speed, 180ms) ease-out, filter var(--print-speed, 180ms) ease-out', '@media (prefers-reduced-motion: reduce)': 'none' } },
  mark: (x: number, y: number) => ({ left: x + '%', top: y + '%' }),
  ink: { color: 'var(--print-ink)', textShadow: '0 1px 1px #fff4d8' },
  raised: {
    color: 'var(--print-ink)', fontFamily: 'Alegreya, Georgia, serif', fontWeight: 800,
    backgroundImage: 'linear-gradient(140deg,#fff6cd,#d29b49 50%,#fbdb8d 83%,#b57931)',
    boxShadow: 'inset 0 0 0 1px #552b0e, inset 0 0 0 3px #f8d48d, inset 0 0 0 4px #9f682c, 0 3px 5px #160701ad',
  },
  control: {
    display: 'grid', placeItems: 'center', padding: 0, margin: 0, borderWidth: 0, backgroundColor: 'transparent',
    minHeight: 44, minWidth: 44, fontFamily: 'Alegreya, Georgia, serif', fontWeight: 750,
    cursor: 'pointer', pointerEvents: 'auto', touchAction: 'manipulation', lineHeight: 1.1,
    WebkitTapHighlightColor: 'transparent', ':disabled': { cursor: 'default' },
    ':focus-visible': { outline: '3px solid var(--object-text)', outlineOffset: -3, boxShadow: '0 0 0 3px var(--print-wine)' },
    ':hover:not(:disabled)': { filter: { default: null, '@media (hover: hover)': 'brightness(1.14)' } },
  },
  center: { position: 'absolute', transform: 'translate(-50%, -50%)' },
  hidden: { position: 'absolute', clipPath: 'inset(50%)', width: 1, height: 1, overflow: 'hidden' },
});

export function Picture({ name, size = 'full' }: { name: Plate; size?: 'base' | 'sample' | 'full' | 'stamp' | 'portrait' | 'laid' }) {
  return <img {...stylex.props(art.photo, size === 'sample' && art.sample, size === 'full' && art.full, size === 'stamp' && art.stamp,
    size === 'portrait' && art.portrait, size === 'laid' && art.laid)} alt="" draggable={false} loading="lazy" src={objectArt(name)} />;
}
