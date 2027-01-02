import * as stylex from '@stylexjs/stylex';

export const art = stylex.create({
  fly: { transition: { default: 'transform var(--print-speed, 180ms) ease-out, filter var(--print-speed, 180ms) ease-out', '@media (prefers-reduced-motion: reduce)': 'none' } },
  mark: (x: number, y: number) => ({ left: x + '%', top: y + '%' }),
  ink: { color: 'var(--print-ink)', textShadow: '0 1px 1px #fff4d8' },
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
