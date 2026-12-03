import * as stylex from '@stylexjs/stylex';
import type { CSSProperties } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PuzzleStatus } from '../../puzzles/contract';
import {
  axisToAngleRadians,
  createDialLock,
  type DialLockConfig,
  type DialLockState,
} from '../../puzzles/dial';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { puzzleStyles } from './puzzleStyles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
  outlineOffset: 3,
} as const;

export type DialLockViewProps = {
  config: DialLockConfig;
  theme: AreTheme;
  title?: string;
  resetKey?: number;
  initialSolved?: boolean;
  onStatusChange?: (status: PuzzleStatus) => void;
};

const styles = stylex.create({
  singleRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  dialRing: {
    position: 'relative',
    width: 112,
    height: 112,
    borderRadius: '50%',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 42%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    display: 'grid',
    placeItems: 'center',
  },
  dialPointer: {
    position: 'absolute',
    inset: 8,
    transform: 'rotate(var(--dial-deg, 0deg))',
    transitionProperty: 'transform',
    transitionDuration: '140ms',
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0.01ms' },
  },
  dialPip: {
    width: 10,
    height: 18,
    marginInline: 'auto',
    borderRadius: 99,
    backgroundColor: 'var(--object-accent)',
  },
  stepButton: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 32%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-text)',
    fontSize: 18,
    fontWeight: 900,
    cursor: 'pointer',
    touchAction: 'manipulation',
    ':hover': { borderColor: 'var(--object-accent)' },
    ':focus-visible': focusRing,
    ':disabled': { cursor: 'default', opacity: 0.5 },
  },
  readout: {
    display: 'grid',
    placeItems: 'center',
    minWidth: 64,
    minHeight: 48,
    paddingInline: 10,
    borderRadius: 10,
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-accent)',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 20,
    fontWeight: 900,
  },
  slider: {
    width: 'min(260px, 100%)',
    minHeight: 44,
    accentColor: 'var(--object-accent)',
    ':focus-visible': focusRing,
  },
  rotorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))',
    gap: 10,
    width: 'min(360px, 100%)',
    justifySelf: 'center',
  },
  rotorColumn: {
    display: 'grid',
    gap: 6,
    justifyItems: 'stretch',
  },
  rotorLabel: {
    textAlign: 'center',
    color: 'var(--object-muted)',
    fontSize: 11,
    fontWeight: 800,
  },
});

function buildInitialDialState(config: DialLockConfig, initialSolved: boolean): DialLockState {
  const machine = createDialLock(config);
  if (!initialSolved) return machine.initialState;
  return Object.freeze({
    values: Object.freeze(Object.fromEntries(config.axes.map((axis) => [axis.id, axis.target]))),
    status: 'solved',
    attempts: 1,
  });
}

function formatAxisNumber(value: number, max: number): string {
  const digits = Math.max(2, String(Math.round(Math.abs(max))).length);
  return String(Math.round(value)).padStart(digits, '0');
}

export function DialLockView({
  config,
  theme,
  title,
  resetKey = 0,
  initialSolved = false,
  onStatusChange,
}: DialLockViewProps) {
  const machine = useMemo(() => createDialLock(config), [config]);
  const [state, setState] = useState<DialLockState>(() => buildInitialDialState(config, initialSolved));
  const variables = toObjectThemeStyle(theme);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setState(buildInitialDialState(config, initialSolved));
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

  const singleAxis = config.axes.length === 1 ? config.axes[0] : null;

  useEffect(() => {
    if (!singleAxis) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (state.status === 'solved') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        dispatch({ type: 'STEP', axisId: singleAxis.id, direction: 1 });
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        dispatch({ type: 'STEP', axisId: singleAxis.id, direction: -1 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const feedbackText = state.status === 'solved'
    ? 'Alinhamento confirmado.'
    : state.status === 'error'
      ? `Posição incorreta (tentativa ${state.attempts}). Ajuste novamente.`
      : singleAxis && singleAxis.wrap === false
        ? `Escala linear (${singleAxis.min}–${singleAxis.max}).`
        : 'Ajuste os eixos até a posição correta.';

  const singleValue = singleAxis ? (state.values[singleAxis.id] ?? singleAxis.initial) : 0;
  const angleDegrees = singleAxis ? Math.round((-axisToAngleRadians(singleValue, singleAxis) * 180) / Math.PI) : 0;
  const dialStyle = singleAxis
    ? ({ ...variables, '--dial-deg': `${angleDegrees}deg` } as CSSProperties)
    : variables;

  return (
    <section
      {...stylex.props(
        puzzleStyles.shell,
        state.status === 'solved' ? puzzleStyles.shellSolved : state.status === 'error' ? puzzleStyles.shellError : undefined,
      )}
      style={dialStyle}
      aria-label={title ?? 'Controle rotativo'}
    >
      <div {...stylex.props(puzzleStyles.header)}>
        <h3 {...stylex.props(puzzleStyles.title)}>{title ?? 'Controle rotativo'}</h3>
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

      {singleAxis && singleAxis.wrap !== false ? (
        <>
          <div {...stylex.props(styles.singleRow)}>
            <button
              {...stylex.props(styles.stepButton)}
              type="button"
              disabled={state.status === 'solved'}
              aria-label={`Diminuir ${singleAxis.label.toLowerCase()}`}
              onClick={() => dispatch({ type: 'STEP', axisId: singleAxis.id, direction: -1 })}
            >
              −
            </button>
            <div {...stylex.props(styles.dialRing)} aria-hidden="true">
              <div {...stylex.props(styles.dialPointer)}>
                <div {...stylex.props(styles.dialPip)} />
              </div>
              <output {...stylex.props(styles.readout)} aria-label={singleAxis.label}>
                {formatAxisNumber(singleValue, singleAxis.max)}
              </output>
            </div>
            <button
              {...stylex.props(styles.stepButton)}
              type="button"
              disabled={state.status === 'solved'}
              aria-label={`Aumentar ${singleAxis.label.toLowerCase()}`}
              onClick={() => dispatch({ type: 'STEP', axisId: singleAxis.id, direction: 1 })}
            >
              +
            </button>
          </div>
          <p {...stylex.props(puzzleStyles.metaNote)}>
            valor={formatAxisNumber(singleValue, singleAxis.max)} · ângulo={angleDegrees}°
          </p>
        </>
      ) : singleAxis ? (
        <>
          <div {...stylex.props(styles.singleRow)}>
            <button
              {...stylex.props(styles.stepButton)}
              type="button"
              disabled={state.status === 'solved'}
              aria-label={`Diminuir ${singleAxis.label.toLowerCase()}`}
              onClick={() => dispatch({ type: 'STEP', axisId: singleAxis.id, direction: -1 })}
            >
              −
            </button>
            <input
              {...stylex.props(styles.slider)}
              type="range"
              min={singleAxis.min}
              max={singleAxis.max}
              step={singleAxis.step ?? 1}
              value={singleValue}
              aria-label={singleAxis.label}
              disabled={state.status === 'solved'}
              onChange={(event) => dispatch({
                type: 'SET',
                axisId: singleAxis.id,
                value: Number(event.currentTarget.value),
              })}
            />
            <output {...stylex.props(styles.readout)} aria-live="polite">
              {formatAxisNumber(singleValue, singleAxis.max)}
            </output>
            <button
              {...stylex.props(styles.stepButton)}
              type="button"
              disabled={state.status === 'solved'}
              aria-label={`Aumentar ${singleAxis.label.toLowerCase()}`}
              onClick={() => dispatch({ type: 'STEP', axisId: singleAxis.id, direction: 1 })}
            >
              +
            </button>
          </div>
          <p {...stylex.props(puzzleStyles.metaNote)}>
            sinal={formatAxisNumber(singleValue, singleAxis.max)} · faixa={singleAxis.min}..{singleAxis.max}
          </p>
        </>
      ) : (
        <>
          <div {...stylex.props(styles.rotorGrid)}>
            {config.axes.map((axis) => {
              const axisValue = state.values[axis.id] ?? axis.initial;
              return (
                <div key={axis.id} {...stylex.props(styles.rotorColumn)}>
                  <span {...stylex.props(styles.rotorLabel)}>{axis.label}</span>
                  <button
                    {...stylex.props(styles.stepButton)}
                    type="button"
                    disabled={state.status === 'solved'}
                    aria-label={`Aumentar ${axis.label.toLowerCase()}`}
                    onClick={() => dispatch({ type: 'STEP', axisId: axis.id, direction: 1 })}
                  >
                    +
                  </button>
                  <output {...stylex.props(styles.readout)} aria-label={axis.label}>
                    {axisValue}
                  </output>
                  <button
                    {...stylex.props(styles.stepButton)}
                    type="button"
                    disabled={state.status === 'solved'}
                    aria-label={`Diminuir ${axis.label.toLowerCase()}`}
                    onClick={() => dispatch({ type: 'STEP', axisId: axis.id, direction: -1 })}
                  >
                    −
                  </button>
                </div>
              );
            })}
          </div>
          <p {...stylex.props(puzzleStyles.metaNote)}>
            rotores={config.axes.map((axis) => state.values[axis.id] ?? axis.initial).join('')}
          </p>
        </>
      )}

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
