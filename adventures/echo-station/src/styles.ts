import * as stylex from '@stylexjs/stylex';

const focusRing = { outlineWidth: 2, outlineStyle: 'solid', outlineColor: 'var(--object-accent)', outlineOffset: 4 } as const;
const unfold = stylex.keyframes({
  from: { transform: 'translateY(7px)', opacity: 0.7 },
  to: { transform: 'translateY(0)', opacity: 1 },
});

export const echoStyles = stylex.create({
  shell: { width: 'min(1040px, 100%)', marginInline: 'auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap', marginBottom: 14, '@media (max-width: 650px)': { justifyContent: 'center', textAlign: 'center' } },
  identity: { display: 'grid', gap: 4 },
  location: { margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--object-muted)', letterSpacing: 2, textTransform: 'uppercase' },
  title: { margin: 0, color: 'var(--object-accent)', fontSize: 'clamp(42px, 6vw, 58px)' },
  actions: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center' },
  link: { fontSize: 16, paddingInline: 5 },
  button: { minWidth: 48, minHeight: 48, paddingInline: 12 },
  primary: { width: 'min(100%, 340px)' },
  sceneHeader: { display: 'grid', justifyItems: 'center', gap: 7, textAlign: 'center', marginBlock: '22px 18px', textWrap: 'balance' },
  sceneTitle: { margin: 0, fontSize: 28, lineHeight: 1.16, scrollMarginTop: 24, ':focus': { outline: 'none' }, ':focus-visible': focusRing },
  progress: { width: 112, height: 7, accentColor: 'var(--object-accent)' },
  steps: { display: 'grid', gridTemplateColumns: { default: 'repeat(4, minmax(0, 1fr))', '@media (max-width: 640px)': 'repeat(2, minmax(0, 1fr))' }, gap: 5, padding: '6px 0', margin: 0, borderBlockWidth: 1, borderBlockStyle: 'solid', borderBlockColor: 'var(--object-metal)', listStyle: 'none' },
  step: { width: '100%', textAlign: 'center', paddingInline: 3, gap: 5, lineHeight: 1.1, fontSize: 16, ':disabled': { color: 'var(--object-muted)', cursor: 'default', textDecoration: 'none' } },
  currentStep: { backgroundColor: 'var(--object-accent)', color: 'var(--print-ink)' },
  content: {
    display: 'grid', gap: 20, alignItems: 'center',
    gridTemplateColumns: { default: 'minmax(0, 1.12fr) minmax(300px, .88fr)', '@media (max-width: 760px)': 'minmax(0, 1fr)' },
    gridTemplateAreas: { default: '"artifact controls"', '@media (max-width: 760px)': '"controls" "artifact"' },
  },
  instrument: { minWidth: 0, width: 'min(100%, 660px)', marginInline: 'auto', display: 'grid', gap: 12, justifyItems: 'center', textAlign: 'center' },
  stage: { minWidth: 0, width: '100%', height: 'clamp(250px, min(88vw, 52vh), 460px)' },
  seal: { width: 'min(80%, 340px)', margin: 'auto', '@media (max-width: 760px)': { width: 'min(47%, 190px)' } },
  narrativeStage: { display: 'grid', alignContent: 'center', gap: 14, textAlign: 'center', minWidth: 0 },
  panel: { gridArea: 'controls', gap: 12, animationName: unfold, animationDuration: '280ms', animationTimingFunction: 'ease-out', '@media (prefers-reduced-motion: reduce)': { animationName: 'none' } },
  instruction: { margin: 0, maxWidth: '52ch', fontSize: 17, lineHeight: 1.4 },
  status: { margin: 0, minHeight: 24, color: 'var(--object-muted)', fontSize: 17, fontWeight: 700 },
  controls: { width: '100%', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  slider: { width: '100%', margin: 0, minHeight: 44 },
  readout: { flexGrow: 1, minWidth: 48, color: 'var(--print-wine)', fontSize: 30, fontWeight: 800, textAlign: 'center' },
  rotors: { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 },
  rotor: { display: 'grid', gap: 4, textAlign: 'center', fontSize: 16 },
  journal: { display: 'grid', gap: 6, margin: '22px auto', width: 'min(100%, 700px)' },
  journalText: { margin: '12px 0 0', fontSize: 18 },
  summary: { minHeight: 44, cursor: 'pointer', paddingBlock: 9, color: 'var(--object-accent)', fontWeight: 700, ':focus-visible': focusRing },
  dialog: { width: 'min(460px, calc(100% - 28px))', '::backdrop': { backgroundColor: '#25120bcc' } },
});
