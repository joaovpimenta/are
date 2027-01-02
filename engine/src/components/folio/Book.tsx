import * as stylex from '@stylexjs/stylex';

const focus = { outlineWidth: 3, outlineStyle: 'solid', outlineColor: 'var(--print-wine)', outlineOffset: 3, boxShadow: '0 0 0 4px var(--print-paper)' } as const;

export const book = stylex.create({
  desk: {
    minHeight: '100dvh', padding: 'clamp(10px, 3vw, 36px)', color: 'var(--object-text)',
    fontFamily: 'Alegreya, Georgia, serif', fontSize: 17, lineHeight: 1.4, fontWeight: 500,
    backgroundColor: 'var(--print-desk)',
    backgroundImage: 'var(--paper-grain), linear-gradient(118deg, var(--object-surface-raised), var(--object-surface) 32%, var(--print-desk) 81%)',
    backgroundBlendMode: 'overlay, normal',
    fontVariantNumeric: 'lining-nums tabular-nums', accentColor: 'var(--object-surface)',
  },
  paper: {
    color: 'var(--print-ink)', backgroundColor: 'var(--print-paper)',
    backgroundImage: 'var(--paper-grain), linear-gradient(95deg, var(--print-edge), transparent 6%, var(--print-light) 48%, transparent 94%, var(--print-edge))',
    backgroundBlendMode: 'overlay, normal',
    borderWidth: 4, borderStyle: 'double', borderColor: 'var(--print-rule)', borderRadius: 3,
    boxShadow: '0 2px 3px #25100570, 0 10px 22px #0e090739',
    padding: 'clamp(14px, 2.5vw, 28px)', minWidth: 0,
  },
  note: { display: 'grid', gap: 12, width: '100%', alignContent: 'center', lineHeight: 1.4, fontSize: 17 },
  line: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { margin: 0, textWrap: 'balance', fontSize: 'clamp(26px, 4vw, 38px)', lineHeight: 1.08, fontWeight: 750 },
  script: { fontFamily: '"Alex Brush", Georgia, serif', fontWeight: 400, lineHeight: 1.08 },
  rubric: { margin: 0, color: 'var(--print-wine)', fontSize: 14, fontWeight: 800, letterSpacing: '0.085em', textTransform: 'uppercase' },
  plate: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    minHeight: 46, minWidth: 44, padding: '9px 16px', borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--object-metal)', borderRadius: 7,
    backgroundColor: 'var(--object-surface)', backgroundImage: 'linear-gradient(170deg, #fff9dc15, transparent 58%, #15080035)',
    boxShadow: 'inset 0 0 0 3px #1d0e0733, inset 0 0 0 4px var(--object-metal), 0 3px 5px #260c0545',
    color: 'var(--object-text)', textDecoration: 'none', textAlign: 'center', fontSize: 16, fontWeight: 700, lineHeight: 1.15,
    cursor: 'pointer', touchAction: 'manipulation', transitionProperty: 'transform, filter',
    transitionDuration: 'var(--print-speed, 160ms)',
    ':hover': { filter: 'brightness(1.16)' },
    ':active': { transform: 'translateY(1px)' },
    ':focus-visible': focus,
    ':disabled': { backgroundColor: 'var(--print-disabled)', cursor: 'default', filter: 'none', transform: 'none', boxShadow: 'inset 0 0 0 2px #1a0f0330' },
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0s', ':active': { transform: 'none' } },
  },
  wine: { backgroundColor: 'var(--print-wine)' },
  lit: { backgroundColor: 'var(--print-wine)', color: 'var(--object-text)', boxShadow: 'inset 0 0 0 3px var(--object-accent)' },
  bare: {
    minHeight: 44, minWidth: 44, padding: '6px 8px', display: 'inline-flex', justifyContent: 'center', alignItems: 'center',
    gap: 7, backgroundColor: 'transparent', borderWidth: 0, borderRadius: 3, color: 'inherit', textUnderlineOffset: 4,
    textDecoration: 'none', fontWeight: 700, cursor: 'pointer', touchAction: 'manipulation',
    ':focus-visible': focus, ':hover': { textDecoration: 'underline' }, ':active': { backgroundColor: '#bf954a38' },
  },
  seal: { display: 'inline-grid', placeItems: 'center', borderRadius: '50%', backgroundColor: 'var(--object-surface)', color: 'var(--object-accent)', width: 46, height: 46, boxShadow: 'inset 0 0 0 2px var(--object-metal), inset 0 0 0 4px var(--object-surface), inset 0 0 0 5px var(--object-accent), 0 3px 5px #34130040' },
  stamp: { display: 'inline-flex', gap: 6, alignItems: 'center', width: 'fit-content', color: 'var(--print-wine)', borderWidth: 3, borderStyle: 'double', borderColor: 'currentColor', padding: '3px 10px', textTransform: 'uppercase', letterSpacing: 1, fontSize: 13, fontWeight: 800, transform: 'rotate(-2deg)' },
  success: { color: 'var(--print-success)' },
  error: { color: 'var(--print-wine)' },
  still: { '--print-speed': '0ms' },
});

// Single-line dies for the index, the inspection labels and the controls.
const paths = {
  keypad: 'M5 3h14v18H5zM8 6h8M9 10h.1M12 10h.1M15 10h.1M9 14h.1M12 14h.1M15 14h.1M12 18h.1',
  dial: 'M12 3a9 9 0 1 1-.01 0M12 8a4 4 0 1 1-.01 0M12 3v2m7 7h2M3 12h2m7 7v2M12 12l3-3',
  inventory: 'M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 11h4v3h-4z',
  dialogue: 'M4 14v-3a8 8 0 0 1 16 0v5q0 5-7 5M4 11h3v7H4q-2 0-2-3v-1q0-3 2-3m16 0h-3v7h3q2 0 2-3v-1q0-3-2-3',
  sequence: 'M3 16V6h6v10zm9-5 4-6 5 6-5 6zM3 20h18',
  switches: 'M5 3v7m0 4v7m7-18v11m0 4v3m7-18v3m0 4v11M2 10h6v4H2zm7 4h6v4H9zm7-8h6v4h-6z',
  reveal: 'M10 3a7 7 0 1 1-.01 0M15 15l6 6M6 10q0-4 4-4',
  feedback: 'M12 3a9 9 0 1 1-.01 0M7 12l3 3 7-7',
  tuner: 'M3 7h18v13H3zM5 7l14-5M6 11h5m-5 3h5m-5 3h5M16 12a2 2 0 1 1-.01 0M15 17h2',
  levers: 'M3 20h18v-4H3zm6-4L6 8m9 8 3-8M5 3a2.5 2.5 0 1 1-.01 0M19 3a2.5 2.5 0 1 1-.01 0',
  cipher: 'M2 6h20v12H2zM8 6v12m8-12v12M4 12h2m5 0h2m5 0h2',
  locks: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  key: 'M8 3a5 5 0 1 1-.01 0M12 12l9 9m-5-5 3-3m0 6 2-2',
  film: 'M11 3a9 9 0 1 1-.01 0M11 7a1 1 0 1 1-.01 0M7 11a1 1 0 1 1-.01 0M15 11a1 1 0 1 1-.01 0M11 15a1 1 0 1 1-.01 0M11 21h11',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15M5 10l2 3 6-4 5 4',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  motion: 'M3 12h4l3-8 4 16 3-8h4',
  vibration: 'M8 5h8v14H8zM5 8q-2 4 0 8m14-8q2 4 0 8',
  sustained: 'M8 5h8v14H8zM5 8q-2 4 0 8m14-8q2 4 0 8M2.5 6Q0 12 2.5 18M21.5 6Q24 12 21.5 18',
  quiet: 'M8 8v11h8v-3M8 5h8v6M3 3l18 18',
  palette: 'M12 3a9 9 0 1 1-.01 0M12 3v18M12 6a6 6 0 0 0 0 12z',
  view: 'M2 12Q12 -3 22 12Q12 27 2 12ZM8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  book: 'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
  next: 'M3 12h17m-7-7 7 7-7 7',
  close: 'M5 5l14 14M5 19 19 5',
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d={paths[name]} /></svg>;
}
