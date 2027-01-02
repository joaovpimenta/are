import * as stylex from '@stylexjs/stylex';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { hapticMode, setHapticMode, subscribeHaptics, supportsHaptics, type HapticMode } from '../hardware/haptics';
import { book, Icon } from './Book';

const labels = { short: 'Vibração curta', long: 'Vibração longa', off: 'Sem vibração' };
const icons = { short: 'vibration', long: 'sustained', off: 'quiet' } as const;
const styles = stylex.create({
  setting: { position: 'relative', fontSize: 16, whiteSpace: 'nowrap',
    ':focus-within': { outline: '2px solid currentColor', outlineOffset: -2 } },
  select: { position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', fontSize: 16 },
  compact: { '@media (max-width: 824px)': { display: 'none' } },
  notice: { display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', lineHeight: 1.25, fontSize: 16, fontWeight: 600 },
  slip: {
    width: 'min(100%, 700px)', margin: '0 auto 16px', padding: '8px 6px 8px 14px',
  },
  message: { flexGrow: 1, margin: 0, textWrap: 'balance' },
  ink: { color: 'var(--print-wine)', fontWeight: 800 },
  symbol: { display: 'flex', '@media (max-width: 380px)': { display: 'none' } },
  dismiss: { flexShrink: 0, padding: 4 },
});

const noticeKey = 'are.haptics.notice';
let seenInDocument = false;

function firstOpening() {
  if (seenInDocument || !supportsHaptics() || hapticMode() === 'off') return false;
  try { return sessionStorage.getItem(noticeKey) !== 'seen'; }
  catch { return true; }
}

// The browser cannot report Silent or Do Not Disturb. Offer a hint, never a
// diagnosis. In the room it temporarily occupies the operator's existing note.
export function HapticNotice({ children, closeStyle }: { children?: ReactNode; closeStyle?: stylex.StyleXStyles }) {
  const [open, setOpen] = useState(firstOpening);
  useEffect(() => {
    if (!open) return;
    seenInDocument = true;
    try { sessionStorage.setItem(noticeKey, 'seen'); }
    catch { /* Keep the notice local to this document if storage is blocked. */ }
    return subscribeHaptics(() => {
      if (hapticMode() === 'off') setOpen(false);
    });
  }, [open]);

  if (!open) return children ?? null;
  const embedded = children !== undefined;
  return <div role="note" aria-label="Vibração do celular"
    {...stylex.props(!embedded && book.paper, styles.notice, !embedded && styles.slip)}>
    {!embedded && <span {...stylex.props(styles.symbol, styles.ink)}><Icon name="vibration" size={26} /></span>}
    <p {...stylex.props(styles.message)}>
      Para sentir as vibrações, desative o <strong {...stylex.props(styles.ink)}>Não&nbsp;Perturbe</strong> e
      troque o Silencioso por <strong {...stylex.props(styles.ink)}>Vibrar</strong>.
    </p>
    <button type="button" aria-label="Fechar aviso de vibração" onClick={() => setOpen(false)}
      {...stylex.props(book.bare, styles.dismiss, styles.ink, closeStyle)}><Icon name="close" /></button>
  </div>;
}

// Keep the native picker, including on touch and keyboard. Its printed label
// can collapse to the matching symbol in the narrow toolbars.
export function HapticSetting({ compact = false }: { compact?: boolean }) {
  const mode = useSyncExternalStore(subscribeHaptics, hapticMode, hapticMode);
  if (!supportsHaptics()) return compact ? null : <span>Vibração indisponível neste navegador.</span>;
  return <label {...stylex.props(book.bare, styles.setting)} title={labels[mode]}>
    <Icon name={icons[mode]} />
    <span aria-hidden="true" {...stylex.props(compact && styles.compact)}>{labels[mode]}</span>
    <select {...stylex.props(styles.select)} aria-label="Vibração" value={mode}
      aria-description="Ajusta a duração dos pulsos em aparelhos compatíveis. O som não muda."
      onChange={event => setHapticMode(event.currentTarget.value as HapticMode)}>
      {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  </label>;
}
