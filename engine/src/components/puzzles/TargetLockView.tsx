import * as stylex from '@stylexjs/stylex';
import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PuzzleStatus } from '../../puzzles/contract';
import {
  createTargetLock,
  formatGeoCoordinates,
  projectVirtualMapPoint,
  unprojectVirtualMapPoint,
  type TargetLockConfig,
  type TargetLockState,
} from '../../puzzles/target';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { puzzleStyles } from './puzzleStyles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
  outlineOffset: 3,
} as const;

export type TargetLockViewProps = {
  config: TargetLockConfig;
  theme: AreTheme;
  title?: string;
  resetKey?: number;
  initialSolved?: boolean;
  onStatusChange?: (status: PuzzleStatus) => void;
};

const styles = stylex.create({
  mapButton: {
    position: 'relative',
    width: '100%',
    minHeight: 220,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--object-accent) 32%, transparent)',
    backgroundColor: 'var(--object-surface-raised)',
    backgroundImage: [
      'linear-gradient(color-mix(in srgb, var(--object-accent) 14%, transparent) 1px, transparent 1px)',
      'linear-gradient(90deg, color-mix(in srgb, var(--object-accent) 14%, transparent) 1px, transparent 1px)',
      'radial-gradient(circle at center, var(--object-accent-soft), transparent 48%)',
    ].join(','),
    backgroundSize: '32px 32px, 32px 32px, auto',
    color: 'var(--object-text)',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'crosshair',
    touchAction: 'manipulation',
    ':focus-visible': focusRing,
    ':disabled': { cursor: 'default', opacity: 0.72 },
  },
  crosshair: {
    position: 'absolute',
    insetBlockStart: '50%',
    insetInlineStart: '50%',
    width: 24,
    height: 24,
    borderRadius: '50%',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'color-mix(in srgb, var(--object-accent) 65%, transparent)',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  pin: {
    position: 'absolute',
    insetBlockStart: 'var(--pin-y, 50%)',
    insetInlineStart: 'var(--pin-x, 50%)',
    width: 18,
    height: 18,
    borderRadius: '50%',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'var(--object-surface)',
    backgroundColor: 'var(--object-accent)',
    boxShadow: '0 0 18px var(--object-accent)',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
});

function buildInitialTargetState(config: TargetLockConfig, initialSolved: boolean): TargetLockState {
  const machine = createTargetLock(config);
  if (!initialSolved) return machine.initialState;
  return Object.freeze({
    selected: config.target,
    distance: 0,
    status: 'solved',
    attempts: 1,
  });
}

export function TargetLockView({
  config,
  theme,
  title,
  resetKey = 0,
  initialSolved = false,
  onStatusChange,
}: TargetLockViewProps) {
  const machine = useMemo(() => createTargetLock(config), [config]);
  const [state, setState] = useState<TargetLockState>(() => buildInitialTargetState(config, initialSolved));
  const [sensorNote, setSensorNote] = useState<string | null>(null);
  const variables = toObjectThemeStyle(theme);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setState(buildInitialTargetState(config, initialSolved));
    setSensorNote(null);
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

  const handleMapClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (state.status === 'solved') return;
    let horizontal = 0.5;
    let vertical = 0.5;
    if (event.detail !== 0) {
      const bounds = event.currentTarget.getBoundingClientRect();
      if (bounds.width > 0 && bounds.height > 0) {
        horizontal = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        vertical = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      }
    }
    setSensorNote(null);
    if (config.space === 'geo-haversine') {
      dispatch({
        type: 'SELECT_POINT',
        point: projectVirtualMapPoint(horizontal, vertical, config.target, config.mapSpanDegrees),
      });
    } else {
      dispatch({
        type: 'SELECT_POINT',
        point: {
          x: config.target.x + (horizontal - 0.5) * 100,
          y: config.target.y + (0.5 - vertical) * 100,
        },
      });
    }
  };

  const readDeviceLocation = () => {
    if (state.status === 'solved') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSensorNote('Geolocalização indisponível neste dispositivo/navegador.');
      return;
    }
    setSensorNote('Consultando o GPS do dispositivo…');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSensorNote(`Posição recebida (precisão ~${Math.round(position.coords.accuracy)} m).`);
        dispatch({
          type: 'SELECT_POINT',
          point: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      () => {
        setSensorNote('Não foi possível obter o GPS (verifique HTTPS e permissão ou use a simulação).');
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const pinCoords = useMemo(() => {
    if (!state.selected) return null;
    if (config.space === 'geo-haversine' && 'latitude' in state.selected) {
      return unprojectVirtualMapPoint(state.selected, config.target, config.mapSpanDegrees);
    }
    if (config.space === 'planar-2d' && 'x' in state.selected) {
      return {
        horizontal: Math.max(0, Math.min(1, 0.5 + (state.selected.x - config.target.x) / 100)),
        vertical: Math.max(0, Math.min(1, 0.5 - (state.selected.y - config.target.y) / 100)),
      };
    }
    return null;
  }, [config, state.selected]);

  const shellStyle = pinCoords
    ? ({
        ...variables,
        '--pin-x': `${(pinCoords.horizontal * 100).toFixed(2)}%`,
        '--pin-y': `${(pinCoords.vertical * 100).toFixed(2)}%`,
      } as CSSProperties)
    : variables;

  const coordLabel = !state.selected
    ? 'Nenhuma coordenada selecionada.'
    : 'latitude' in state.selected
      ? formatGeoCoordinates(state.selected)
      : `${state.selected.x.toFixed(1)}, ${state.selected.y.toFixed(1)}`;

  const feedbackText = state.status === 'solved'
    ? 'Localização confirmada dentro da tolerância.'
    : state.status === 'error' && state.distance !== null
      ? `Fora do alvo: distância ${Math.round(state.distance)} m (tolerância: ${config.tolerance} m).`
      : sensorNote ?? 'Selecione uma posição e confirme em Validar.';

  return (
    <section
      {...stylex.props(
        puzzleStyles.shell,
        state.status === 'solved' ? puzzleStyles.shellSolved : state.status === 'error' ? puzzleStyles.shellError : undefined,
      )}
      style={shellStyle}
      aria-label={title ?? 'Localizador de alvo'}
    >
      <div {...stylex.props(puzzleStyles.header)}>
        <h3 {...stylex.props(puzzleStyles.title)}>{title ?? 'Localizador de alvo'}</h3>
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

      {config.inputMode === 'virtual-map' ? (
        <button
          {...stylex.props(styles.mapButton)}
          type="button"
          aria-label="Selecionar ponto no mapa virtual"
          disabled={state.status === 'solved'}
          onClick={handleMapClick}
        >
          <span {...stylex.props(styles.crosshair)} aria-hidden="true" />
          {pinCoords ? <span {...stylex.props(styles.pin)} aria-hidden="true" /> : null}
          Toque no mapa para marcar coordenadas
        </button>
      ) : (
        <div {...stylex.props(puzzleStyles.controlsRow)}>
          <button
            {...stylex.props(puzzleStyles.primaryButton)}
            type="button"
            disabled={state.status === 'solved'}
            onClick={readDeviceLocation}
          >
            Usar localização do dispositivo
          </button>
        </div>
      )}

      <p {...stylex.props(puzzleStyles.metaNote)}>
        {coordLabel}
        {state.distance !== null ? ` · distância=${Math.round(state.distance)} m` : ''}
      </p>

      <div {...stylex.props(puzzleStyles.controlsRow)}>
        <button
          {...stylex.props(puzzleStyles.primaryButton)}
          type="button"
          disabled={state.status === 'solved' || state.selected === null}
          onClick={() => dispatch({ type: 'SUBMIT' })}
        >
          Validar
        </button>
        {config.allowSimulation ? (
          <button
            {...stylex.props(puzzleStyles.secondaryButton)}
            type="button"
            disabled={state.status === 'solved'}
            onClick={() => {
              setSensorNote('Alvo simulado no ponto de referência.');
              dispatch({ type: 'SIMULATE_TARGET' });
            }}
          >
            {config.inputMode === 'virtual-map' ? 'Selecionar alvo de teste' : 'Simular posição de teste'}
          </button>
        ) : null}
        <button
          {...stylex.props(puzzleStyles.secondaryButton)}
          type="button"
          disabled={state.status === 'solved' || state.selected === null}
          onClick={() => {
            setSensorNote(null);
            dispatch({ type: 'CLEAR' });
          }}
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
