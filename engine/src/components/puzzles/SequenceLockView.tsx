import * as stylex from '@stylexjs/stylex';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  headingFromOrientation,
  isCompassDirection,
  isHeadingAligned,
} from '../../input/deviceCompass';
import { playNote } from '../../input/noteAudio';
import { capturePointer, releasePointer } from '../../input/pointerCapture';
import type { PuzzleStatus } from '../../puzzles/contract';
import type { PuzzleAdapterKind } from '../../puzzles/presets';
import {
  createSequenceLock,
  type SequenceLockConfig,
  type SequenceLockState,
} from '../../puzzles/sequence';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { puzzleStyles } from './puzzleStyles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
  outlineOffset: 3,
} as const;

export type SequenceLockViewProps = {
  config: SequenceLockConfig;
  theme: AreTheme;
  adapter?: PuzzleAdapterKind;
  title?: string;
  resetKey?: number;
  initialSolved?: boolean;
  onStatusChange?: (status: PuzzleStatus) => void;
};

type CompassDeviceOrientationEvent = Event & {
  alpha: number | null;
  absolute: boolean;
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

const styles = stylex.create({
  grid: {
    display: 'grid',
    gap: 8,
  },
  cols3: { gridTemplateColumns: 'repeat(3, minmax(54px, 1fr))' },
  cols4: { gridTemplateColumns: 'repeat(4, minmax(48px, 1fr))' },
  cols5: { gridTemplateColumns: 'repeat(5, minmax(44px, 1fr))' },
  colsPiano: { gridTemplateColumns: 'repeat(auto-fit, minmax(52px, 1fr))' },
  patternGrid: {
    touchAction: 'none',
    userSelect: 'none',
  },
  tile: {
    minWidth: 44,
    minHeight: 52,
    paddingInline: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 24%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    color: 'var(--object-text)',
    fontSize: 15,
    fontWeight: 900,
    cursor: 'pointer',
    touchAction: 'manipulation',
    transitionProperty: 'border-color, background-color, transform',
    transitionDuration: '120ms',
    ':hover': { borderColor: 'var(--object-accent)' },
    ':focus-visible': focusRing,
    ':disabled': { cursor: 'default', opacity: 0.65 },
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0.01ms' },
  },
  tileSelected: {
    borderColor: 'var(--object-accent)',
    color: 'var(--object-accent)',
    backgroundColor: 'var(--object-accent-soft)',
  },
  patternPoint: {
    width: 60,
    minHeight: 60,
    justifySelf: 'center',
    borderRadius: '50%',
  },
  pianoKey: {
    minHeight: 108,
    display: 'grid',
    alignContent: 'end',
    justifyItems: 'center',
    paddingBottom: 12,
  },
  colorTile: {
    minHeight: 64,
    color: '#ffffff',
    textShadow: '0 1px 4px rgba(0,0,0,.85)',
  },
  red: { backgroundColor: '#c63c4a' },
  blue: { backgroundColor: '#285ea8' },
  green: { backgroundColor: '#267454' },
  yellow: { backgroundColor: '#b88614' },
  purple: { backgroundColor: '#7447a5' },
  orange: { backgroundColor: '#c05d22' },
  pink: { backgroundColor: '#a84878' },
  cyan: { backgroundColor: '#147889' },
  white: { backgroundColor: '#dadfe6', color: '#111821', textShadow: 'none' },
  black: { backgroundColor: '#111318' },
  strip: {
    minHeight: 46,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'color-mix(in srgb, var(--object-surface-raised) 76%, transparent)',
    color: 'var(--object-muted)',
    fontSize: 12,
  },
  chip: {
    display: 'inline-grid',
    placeItems: 'center',
    minWidth: 30,
    minHeight: 30,
    paddingInline: 8,
    borderRadius: 8,
    backgroundColor: 'var(--object-accent-soft)',
    color: 'var(--object-accent)',
    fontWeight: 900,
  },
  compassBanner: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'color-mix(in srgb, var(--object-surface-raised) 76%, transparent)',
  },
});

function columnsStyle(layout: SequenceLockConfig['layout'], columns?: number) {
  if (layout === 'piano') return styles.colsPiano;
  if (columns === 3) return styles.cols3;
  if (columns === 5) return styles.cols5;
  return styles.cols4;
}

function colorTileStyle(id: string) {
  const key = id.toLocaleLowerCase('pt-BR');
  if (key === 'vermelho') return styles.red;
  if (key === 'azul') return styles.blue;
  if (key === 'verde') return styles.green;
  if (key === 'amarelo') return styles.yellow;
  if (key === 'roxo') return styles.purple;
  if (key === 'laranja') return styles.orange;
  if (key === 'rosa') return styles.pink;
  if (key === 'ciano') return styles.cyan;
  if (key === 'branco') return styles.white;
  if (key === 'preto') return styles.black;
  return undefined;
}

function buildInitialSequenceState(config: SequenceLockConfig, initialSolved: boolean): SequenceLockState {
  const machine = createSequenceLock(config);
  if (!initialSolved) return machine.initialState;
  return Object.freeze({
    selection: Object.freeze([...config.solution]),
    status: 'solved',
    attempts: 1,
  });
}

export function SequenceLockView({
  config,
  theme,
  adapter,
  title,
  resetKey = 0,
  initialSolved = false,
  onStatusChange,
}: SequenceLockViewProps) {
  const machine = useMemo(() => createSequenceLock(config), [config]);
  const [state, setState] = useState<SequenceLockState>(() => buildInitialSequenceState(config, initialSolved));
  const [tracingPattern, setTracingPattern] = useState(false);
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const compassHoldRef = useRef<string | null>(null);
  const variables = toObjectThemeStyle(theme);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setState(buildInitialSequenceState(config, initialSolved));
    setTracingPattern(false);
    setCompassHeading(null);
    compassHoldRef.current = null;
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

  const selectItem = (itemId: string) => {
    if (state.status === 'solved' || state.status === 'error') return;
    if (adapter === 'note-audio') {
      const item = config.items.find((candidate) => candidate.id === itemId);
      if (item?.note) playNote(item.note);
    }
    dispatch({ type: 'SELECT', itemId });
  };

  const selectItemRef = useRef(selectItem);
  selectItemRef.current = selectItem;
  const statusRef = useRef(state.status);
  statusRef.current = state.status;
  const nextCompassTarget = adapter === 'compass-sensor' ? config.solution[state.selection.length] : undefined;
  const nextCompassTargetRef = useRef(nextCompassTarget);
  nextCompassTargetRef.current = nextCompassTarget;

  useLayoutEffect(() => {
    if (adapter !== 'compass-sensor' || typeof window === 'undefined') return;
    const handleOrientation = (rawEvent: Event) => {
      const event = rawEvent as CompassDeviceOrientationEvent;
      const isNative = typeof window.DeviceOrientationEvent === 'function'
        && rawEvent instanceof window.DeviceOrientationEvent;
      const heading = headingFromOrientation({
        alpha: event.alpha,
        absolute: event.absolute,
        eventType: rawEvent.type,
        webkitCompassHeading: event.webkitCompassHeading,
        webkitCompassAccuracy: event.webkitCompassAccuracy,
      }, isNative ? window.screen.orientation?.angle ?? 0 : 0);
      if (heading === null) return;
      setCompassHeading(heading);

      const target = nextCompassTargetRef.current;
      if (statusRef.current !== 'solved' && statusRef.current !== 'error' && target && isCompassDirection(target)) {
        if (isHeadingAligned(heading, target, 15)) {
          if (compassHoldRef.current !== target) {
            compassHoldRef.current = target;
            selectItemRef.current(target);
          }
        } else if (compassHoldRef.current === target) {
          compassHoldRef.current = null;
        }
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation);
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [adapter]);

  useEffect(() => {
    if (
      adapter !== 'compass-sensor'
      || state.status === 'solved'
      || state.selection.length !== config.solution.length
      || !state.selection.every((id, index) => id === config.solution[index])
    ) {
      return;
    }
    const timer = window.setTimeout(() => dispatch({ type: 'SUBMIT' }), 250);
    return () => window.clearTimeout(timer);
  }, [adapter, config.solution, state.selection, state.status]);

  const tracePattern = (event: PointerEvent<HTMLDivElement>, startsTrace: boolean) => {
    if (adapter !== 'pattern-trace' || state.status === 'solved' || state.status === 'error') return;
    if (!startsTrace && !tracingPattern) return;
    if (startsTrace) {
      setTracingPattern(true);
      capturePointer(event.currentTarget, event.pointerId);
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    const cols = config.columns ?? 3;
    const rows = Math.ceil(config.items.length / cols);
    const col = Math.max(0, Math.min(cols - 1, Math.floor(((event.clientX - bounds.left) / bounds.width) * cols)));
    const row = Math.max(0, Math.min(rows - 1, Math.floor(((event.clientY - bounds.top) / bounds.height) * rows)));
    const item = config.items[row * cols + col];
    if (item) selectItem(item.id);
  };

  const stopPatternTrace = (event: PointerEvent<HTMLDivElement>) => {
    if (tracingPattern) setTracingPattern(false);
    releasePointer(event.currentTarget, event.pointerId);
  };

  const feedbackText = state.status === 'solved'
    ? 'Sequência correta confirmada.'
    : state.status === 'error'
      ? `Sequência incorreta (tentativa ${state.attempts}). Use Desfazer ou Limpar.`
      : config.validationMode === 'auto-at-length'
        ? `Selecione ${config.solution.length} itens na ordem correta.`
        : 'Monte a sequência e pressione Validar.';

  return (
    <section
      {...stylex.props(
        puzzleStyles.shell,
        state.status === 'solved' ? puzzleStyles.shellSolved : state.status === 'error' ? puzzleStyles.shellError : undefined,
      )}
      style={variables}
      aria-label={title ?? 'Painel de sequência'}
    >
      <div {...stylex.props(puzzleStyles.header)}>
        <h3 {...stylex.props(puzzleStyles.title)}>{title ?? 'Painel de sequência'}</h3>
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

      {adapter === 'compass-sensor' ? (
        <div {...stylex.props(styles.compassBanner)}>
          <p {...stylex.props(puzzleStyles.metaNote)}>
            {compassHeading === null
              ? 'Bússola física aguardando leitura (use simulação ou botões abaixo).'
              : `Rumo magnético: ${Math.round(compassHeading)}°`}
          </p>
          {nextCompassTarget && state.status !== 'solved' && state.status !== 'error' ? (
            <button
              {...stylex.props(puzzleStyles.secondaryButton)}
              type="button"
              onClick={() => selectItem(nextCompassTarget)}
            >
              Simular alinhamento ({nextCompassTarget})
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        {...stylex.props(
          styles.grid,
          columnsStyle(config.layout, config.columns),
          adapter === 'pattern-trace' ? styles.patternGrid : undefined,
        )}
        onPointerDown={(event) => tracePattern(event, true)}
        onPointerMove={(event) => tracePattern(event, false)}
        onPointerUp={stopPatternTrace}
        onPointerCancel={stopPatternTrace}
      >
        {config.items.map((item) => {
          const selected = state.selection.includes(item.id);
          const colorStyle = item.color ? colorTileStyle(item.id) : undefined;
          return (
            <button
              key={item.id}
              type="button"
              {...stylex.props(
                styles.tile,
                adapter === 'pattern-trace' ? styles.patternPoint : undefined,
                config.layout === 'piano' ? styles.pianoKey : undefined,
                colorStyle ? styles.colorTile : undefined,
                colorStyle,
                selected && !colorStyle ? styles.tileSelected : undefined,
              )}
              aria-pressed={!config.allowRepeats ? selected : undefined}
              aria-label={item.note ? `Tocar ${item.label}` : item.label}
              disabled={state.status === 'solved'}
              onClick={() => selectItem(item.id)}
            >
              {item.symbol ?? item.label}
            </button>
          );
        })}
      </div>

      <div {...stylex.props(styles.strip)} aria-label="Entrada atual" aria-live="polite">
        {state.selection.length === 0 ? (
          <span>Nenhuma posição selecionada ({state.selection.length}/{config.solution.length}).</span>
        ) : (
          state.selection.map((id, index) => {
            const item = config.items.find((candidate) => candidate.id === id);
            return (
              <span key={`${id}-${index}`} {...stylex.props(styles.chip)}>
                {item?.symbol ?? item?.label ?? id}
              </span>
            );
          })
        )}
      </div>

      <div {...stylex.props(puzzleStyles.controlsRow)}>
        {config.validationMode === 'manual-submit' ? (
          <button
            {...stylex.props(puzzleStyles.primaryButton)}
            type="button"
            disabled={state.status === 'solved' || state.selection.length === 0}
            onClick={() => dispatch({ type: 'SUBMIT' })}
          >
            Validar
          </button>
        ) : null}
        <button
          {...stylex.props(puzzleStyles.secondaryButton)}
          type="button"
          disabled={state.status === 'solved' || state.selection.length === 0}
          onClick={() => dispatch({ type: 'UNDO' })}
        >
          Desfazer
        </button>
        <button
          {...stylex.props(puzzleStyles.secondaryButton)}
          type="button"
          disabled={state.status === 'solved' || state.selection.length === 0}
          onClick={() => dispatch({ type: 'CLEAR' })}
        >
          Limpar
        </button>
      </div>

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
