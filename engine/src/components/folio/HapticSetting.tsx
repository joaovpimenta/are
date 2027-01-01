import * as stylex from '@stylexjs/stylex';
import { useSyncExternalStore } from 'react';
import { hapticMode, setHapticMode, subscribeHaptics, supportsHaptics, type HapticMode } from '../hardware/haptics';
import { book, Icon } from './Book';

const labels = { short: 'Vibração curta', long: 'Vibração longa', off: 'Sem vibração' };
const icons = { short: 'vibration', long: 'sustained', off: 'quiet' } as const;
const styles = stylex.create({
  setting: { position: 'relative', fontSize: 16, whiteSpace: 'nowrap',
    ':focus-within': { outline: '2px solid currentColor', outlineOffset: -2 } },
  select: { position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', fontSize: 16 },
  compact: { '@media (max-width: 824px)': { display: 'none' } },
});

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
