import * as stylex from '@stylexjs/stylex';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createCodeLock,
  type CodeLockConfig,
  type CodeLockState,
} from '../../puzzles/code';
import type { PuzzleStatus } from '../../puzzles/contract';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { puzzleStyles } from './puzzleStyles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
  outlineOffset: 3,
} as const;

export type CodeLockViewProps = {
  config: CodeLockConfig;
  theme: AreTheme;
  title?: string;
  resetKey?: number;
  initialSolved?: boolean;
  onStatusChange?: (status: PuzzleStatus) => void;
};

const styles = stylex.create({
  keypadDisplay: {
    width: '100%',
    minHeight: 54,
    paddingInline: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 28%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-accent)',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 24,
    fontWeight: 900,
    letterSpacing: 8,
    textAlign: 'center',
    ':focus-visible': focusRing,
    ':disabled': { opacity: 0.72 },
  },
  keypadGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(52px, 1fr))',
    gap: 8,
    width: 'min(320px, 100%)',
    justifySelf: 'center',
  },
  keyButton: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 24%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-text)',
    fontSize: 17,
    fontWeight: 900,
    cursor: 'pointer',
    touchAction: 'manipulation',
    ':hover': { borderColor: 'var(--object-accent)' },
    ':focus-visible': focusRing,
    ':disabled': { cursor: 'default', opacity: 0.55 },
  },
  keyAction: {
    borderColor: 'color-mix(in srgb, var(--object-accent) 45%, transparent)',
    backgroundColor: 'var(--object-accent-soft)',
    color: 'var(--object-accent)',
  },
  fieldsList: {
    display: 'grid',
    gap: 12,
  },
});

const keypadButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'] as const;

function buildInitialCodeState(config: CodeLockConfig, initialSolved: boolean): CodeLockState {
  const machine = createCodeLock(config);
  if (!initialSolved) return machine.initialState;
  return Object.freeze({
    values: Object.freeze(Object.fromEntries(config.fields.map((field) => [field.id, field.solution]))),
    status: 'solved',
    attempts: 1,
  });
}

export function CodeLockView({
  config,
  theme,
  title,
  resetKey = 0,
  initialSolved = false,
  onStatusChange,
}: CodeLockViewProps) {
  const machine = useMemo(() => createCodeLock(config), [config]);
  const [state, setState] = useState<CodeLockState>(() => buildInitialCodeState(config, initialSolved));
  const variables = toObjectThemeStyle(theme);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setState(buildInitialCodeState(config, initialSolved));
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

  const singleDigitsField = config.fields.length === 1 && config.fields[0].charset === 'digits'
    ? config.fields[0]
    : null;

  useEffect(() => {
    if (!singleDigitsField) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (state.status === 'solved') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        return;
      }
      if (/^[0-9]$/.test(event.key)) {
        dispatch({ type: 'APPEND', fieldId: singleDigitsField.id, char: event.key });
      } else if (event.key === 'Backspace') {
        dispatch({ type: 'BACKSPACE', fieldId: singleDigitsField.id });
      } else if (event.key === 'Escape') {
        dispatch({ type: 'CLEAR' });
      } else if (event.key === 'Enter') {
        if (target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement) return;
        dispatch({ type: 'SUBMIT' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const feedbackText = state.status === 'solved'
    ? 'Código confirmado. Acesso liberado.'
    : state.status === 'error'
      ? `Código incorreto (tentativa ${state.attempts}). Ajuste e tente novamente.`
      : state.status === 'active'
        ? 'Entrada registrada. Confirme quando terminar.'
        : 'Aguardando entrada.';

  return (
    <section
      {...stylex.props(
        puzzleStyles.shell,
        state.status === 'solved' ? puzzleStyles.shellSolved : state.status === 'error' ? puzzleStyles.shellError : undefined,
      )}
      style={variables}
      aria-label={title ?? 'Painel de código'}
    >
      <div {...stylex.props(puzzleStyles.header)}>
        <h3 {...stylex.props(puzzleStyles.title)}>{title ?? 'Painel de código'}</h3>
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

      {singleDigitsField ? (
        <>
          <input
            {...stylex.props(styles.keypadDisplay)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            aria-label={singleDigitsField.label}
            placeholder={'-'.repeat(singleDigitsField.maxLength ?? singleDigitsField.solution.length)}
            value={state.values[singleDigitsField.id] ?? ''}
            disabled={state.status === 'solved'}
            onChange={(event) => dispatch({
              type: 'SET_FIELD',
              fieldId: singleDigitsField.id,
              value: event.currentTarget.value,
            })}
            onKeyDown={(event) => {
              if (event.key === 'Enter') dispatch({ type: 'SUBMIT' });
            }}
          />
          <div {...stylex.props(styles.keypadGrid)} role="group" aria-label="Teclado numérico">
            {keypadButtons.map((key) => {
              const isAction = key === 'C' || key === 'OK';
              return (
                <button
                  key={key}
                  type="button"
                  {...stylex.props(styles.keyButton, isAction ? styles.keyAction : undefined)}
                  disabled={state.status === 'solved'}
                  onClick={() => {
                    if (key === 'C') dispatch({ type: 'CLEAR' });
                    else if (key === 'OK') dispatch({ type: 'SUBMIT' });
                    else dispatch({ type: 'APPEND', fieldId: singleDigitsField.id, char: key });
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>
          <p {...stylex.props(puzzleStyles.metaNote)}>
            entrada={state.values[singleDigitsField.id] || '----'} · tentativas={state.attempts}
          </p>
        </>
      ) : (
        <>
          <div {...stylex.props(styles.fieldsList)}>
            {config.fields.map((field) => (
              <label key={field.id} {...stylex.props(puzzleStyles.inputGroup)}>
                <span {...stylex.props(puzzleStyles.label)}>{field.label}</span>
                <input
                  {...stylex.props(puzzleStyles.input)}
                  type={field.masked ? 'password' : 'text'}
                  inputMode={field.charset === 'digits' ? 'numeric' : 'text'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  value={state.values[field.id] ?? ''}
                  disabled={state.status === 'solved'}
                  onChange={(event) => dispatch({ type: 'SET_FIELD', fieldId: field.id, value: event.currentTarget.value })}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') dispatch({ type: 'SUBMIT' });
                  }}
                />
              </label>
            ))}
          </div>
          <div {...stylex.props(puzzleStyles.controlsRow)}>
            <button
              {...stylex.props(puzzleStyles.primaryButton)}
              type="button"
              disabled={state.status === 'solved' || config.fields.every((f) => !(state.values[f.id] ?? '').length)}
              onClick={() => dispatch({ type: 'SUBMIT' })}
            >
              Validar
            </button>
            <button
              {...stylex.props(puzzleStyles.secondaryButton)}
              type="button"
              disabled={state.status === 'solved'}
              onClick={() => dispatch({ type: 'CLEAR' })}
            >
              Limpar
            </button>
          </div>
        </>
      )}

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
