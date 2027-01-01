import * as stylex from '@stylexjs/stylex';
import { useRef, type ReactNode } from 'react';
import { beginGesture, isTapGesture, moveGesture, type GestureState } from '../../input/gesture';
import { toObjectThemeStyle, type AreTheme } from '../../theme';
import { HardwareLabel } from './HardwareLabel';

const styles = stylex.create({
  hit: {
    pointerEvents: 'auto', display: 'grid', placeItems: 'center', width: 46, height: 46, padding: 0,
    cursor: 'pointer', touchAction: 'manipulation', backgroundColor: 'transparent', borderWidth: 0,
    borderRadius: 5, color: 'var(--object-text)', fontFamily: 'Alegreya, Georgia, serif',
    fontWeight: 800, fontSize: 'clamp(18px, 4vw, 23px)', lineHeight: 1, textShadow: '0 1px 2px var(--print-desk)',
    ':focus-visible': { outlineWidth: 3, outlineStyle: 'solid', outlineColor: 'var(--object-accent)', boxShadow: '0 0 0 5px var(--print-desk)' },
    ':disabled': { cursor: 'default' },
  },
  trim: { borderRadius: '50%' },
  cap: {
    display: 'grid', placeItems: 'center', borderRadius: '50%', width: 31, height: 31,
    color: 'var(--print-ink)', backgroundColor: 'var(--object-accent)', fontSize: 22, textShadow: 'none',
    boxShadow: 'inset 0 0 0 2px var(--print-rule), inset 0 0 0 4px var(--object-metal), 0 2px 3px #100b05',
  },
});

// Native focus and touch share one projected target. Keep a fixed target in CSS
// pixels unless the instrument has closely spaced markings such as compass points.
export function HardwareButton({ position, label, children, theme, disabled, pressed, onPress, onDepress, onHover, trim, distanceFactor }: {
  position: [number, number, number];
  label: string;
  children?: ReactNode;
  theme: AreTheme;
  disabled?: boolean;
  pressed?: boolean;
  onPress: () => void;
  onDepress?: (pressed: boolean) => void;
  onHover?: (hovered: boolean) => void;
  trim?: boolean;
  distanceFactor?: number;
}) {
  const gesture = useRef<GestureState | null>(null);
  return <HardwareLabel position={position} fixed={distanceFactor === undefined} distanceFactor={distanceFactor}>
    <button {...stylex.props(styles.hit, trim && styles.trim)} style={toObjectThemeStyle(theme)} type="button"
      data-key={children === label || undefined} aria-label={label} aria-pressed={pressed} disabled={disabled}
      onPointerEnter={() => onHover?.(true)} onPointerLeave={() => onHover?.(false)}
      onPointerDown={event => {
        // R3F listens on the parent of the canvas. Do not also raycast this press.
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        gesture.current = beginGesture('press', event);
        onDepress?.(true);
      }}
      onPointerMove={event => {
        event.stopPropagation();
        if (gesture.current?.pointerId !== event.pointerId) return;
        gesture.current = moveGesture(gesture.current, event);
        if (gesture.current.phase === 'cancelled') onDepress?.(false);
      }}
      onPointerUp={event => {
        event.stopPropagation();
        if (gesture.current) gesture.current = moveGesture(gesture.current, event);
        onDepress?.(false);
      }}
      onPointerCancel={event => { event.stopPropagation(); gesture.current = null; onDepress?.(false); }}
      onClick={event => {
        event.stopPropagation();
        if (event.detail === 0 || (gesture.current && isTapGesture(gesture.current))) onPress();
        gesture.current = null;
      }}>
      {trim ? <span {...stylex.props(styles.cap)}>{children}</span> : children}
    </button>
  </HardwareLabel>;
}
