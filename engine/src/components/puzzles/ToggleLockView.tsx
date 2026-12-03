import * as stylex from '@stylexjs/stylex';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PuzzleStatus } from '../../puzzles/contract';
import {
  createToggleLock,
  type ToggleLockConfig,
  type ToggleLockState,
} from '../../puzzles/toggle';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { puzzleStyles } from './puzzleStyles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
  outlineOffset: 3,
} as const;

export type ToggleLockViewProps = {
  config: ToggleLockConfig;
  theme: AreTheme;
  title?: string;
  resetKey?: number;
  initialSolved?: boolean;
  onStatusChange?: (status: PuzzleStatus) => void;
};

const styles = stylex.create({
  grid: {
    display: 'grid',
    gap: 8,
  },
  colsAuto: { gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))' },
  cols4: { gridTemplateColumns: 'repeat(4, minmax(56px, 1fr))' },
  toggleButton: {
    display: 'grid',
    gap: 7,
    justifyItems: 'center',
    alignContent: 'center',
    minWidth: 44,
    minHeight: 68,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 24%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-text)',
    fontSize: 12,
    fontWeight: 800,
    cursor: 'pointer',
    touchAction: 'manipulation',
    transitionProperty: 'border-color, background-color',
    transitionDuration: '140ms',
    ':hover': { borderColor: 'var(--object-accent)' },
    ':focus-visible': focusRing,
    ':disabled': { cursor: 'default', opacity: 0.72 },
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0.01ms' },
  },
  toggleActive: {
    borderColor: 'var(--object-accent)',
    backgroundColor: 'var(--object-accent-soft)',
    color: 'var(--object-accent)',
  },
  track: {
    display: 'flex',
    alignItems: 'center',
    width: 34,
    height: 18,
    padding: 2,
    borderRadius: 999,
    backgroundColor: 'var(--object-muted)',
    transitionProperty: 'background-color',
    transitionDuration: '140ms',
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0.01ms' },
  },
  trackOn: {
    backgroundColor: 'var(--object-accent)',
  },
  knob: {
    width: 14,
    height: 14,
    borderRadius: '50%',
    backgroundColor: 'var(--object-surface)',
    transitionProperty: 'transform',
    transitionDuration: '140ms',
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0.01ms' },
  },
  knobOn: {
    transform: 'translateX(16px)',
  },
});

function buildInitialToggleState(config: ToggleLockConfig, initialSolved: boolean): ToggleLockState {
  const machine = createToggleLock(config);
  if (!initialSolved) return machine.initialState;
  return Object.freeze({
    activeIds: Object.freeze(
      config.items.filter((item) => config.solution.includes(item.id)).map((item) => item.id),
    ),
    status: 'solved',
    attempts: 1,
  });
}

export function ToggleLockView({
  config,
  theme,
  title,
  resetKey = 0,
  initialSolved = false,
  onStatusChange,
}: ToggleLockViewProps) {
  const machine = useMemo(() => createToggleLock(config), [config]);
  const [state, setState] = useState<ToggleLockState>(() => buildInitialToggleState(config, initialSolved));
  const variables = toObjectThemeStyle(theme);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setState(buildInitialToggleState(config, initialSolved));
  }, [config, resetKey, initialSolved]);

  const dispatch = (action: Parameters<typeof machine.dispatch>[1]) => {
    setState((current) => {
      const next = machine.dispatch(current, action);
      if (next !== current && next.status !== current.status) {
        queueMicrotask(() => onStatusChangeRef.current?.(next.status));
      }
      return next;
    });
  };

  const feedbackText = state.status === 'solved'
    ? 'Combinação correta confirmada.'
    : state.status === 'error'
      ? `Combinação incorreta (tentativa ${state.attempts}). Ajuste as chaves em qualquer ordem.`
      : `${state.activeIds.length} chave(s) ligada(s). Ordem de ativação não altera o resultado.`;

  return (
    <section
      {...stylex.props(
        puzzleStyles.shell,
        state.status === 'solved' ? puzzleStyles.shellSolved : state.status === 'error' ? puzzleStyles.shellError : undefined,
      )}
      style={variables}
      aria-label={title ?? 'Painel de chaves'}
    >
      <div {...stylex.props(puzzleStyles.header)}>
        <h3 {...stylex.props(puzzleStyles.title)}>{title ?? 'Painel de chaves'}</h3>
        <span
          {...stylex.props(
            puzzleStyles.statusBadge,
            state.status === 'solved'
              ? puzzleStyles.statusSolved
              : state.status === 'error'
                ? puzzleStyles.statusError
                : state.status === 'active'
                  ? puzzleStyles.statusActive
                  : undefined,
          )}
          data-puzzle-status={state.status}
        >
          {state.status}
        </span>
      </div>

      <div {...stylex.props(styles.grid, config.columns === 4 ? styles.cols4 : styles.colsAuto)}>
        {config.items.map((item) => {
          const active = state.activeIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              {...stylex.props(styles.toggleButton, active ? styles.toggleActive : undefined)}
              aria-pressed={active}
              aria-label={`${item.label}: ${active ? 'ligado' : 'desligado'}`}
              disabled={state.status === 'solved'}
              onClick={() => dispatch({ type: 'TOGGLE', itemId: item.id })}
            >
              <span {...stylex.props(styles.track, active ? styles.trackOn : undefined)} aria-hidden="true">
                <span {...stylex.props(styles.knob, active ? styles.knobOn : undefined)} />
              </span>
              <span>{config.items.length > 8 ? item.id : item.label}</span>
            </button>
          );
        })}
      </div>

      {config.validationMode === 'manual-submit' ? (
        <div {...stylex.props(puzzleStyles.controlsRow)}>
          <button
            {...stylex.props(puzzleStyles.primaryButton)}
            type="button"
            disabled={state.status === 'solved'}
            onClick={() => dispatch({ type: 'SUBMIT' })}
          >
            Validar
          </button>
          <button
            {...stylex.props(puzzleStyles.secondaryButton)}
            type="button"
            disabled={state.status === 'solved' || state.activeIds.length === 0}
            onClick={() => dispatch({ type: 'CLEAR' })}
          >
            Limpar
          </button>
        </div>
      ) : null}

      <p
        {...stylex.props(
          puzzleStyles.feedback,
          state.status === 'solved'
            ? puzzleStyles.feedbackSolved
            : state.status === 'error'
              ? puzzleStyles.feedbackError
              : undefined,
        )}
        role="status"
      >
        {feedbackText}
      </p>
    </section>
  );
}
