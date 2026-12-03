import { assertNonEmptyId, type PuzzleMachine, type PuzzleStatus } from './contract';

export type DialValidationMode = 'auto-on-match' | 'manual-submit';

export type DialAxisConfig = {
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly initial: number;
  readonly target: number;
  readonly wrap?: boolean;
  readonly tolerance?: number;
};

export type DialLockConfig = {
  readonly id: string;
  readonly axes: readonly DialAxisConfig[];
  readonly validationMode?: DialValidationMode;
};

export type DialLockState = {
  readonly values: Readonly<Record<string, number>>;
  readonly status: PuzzleStatus;
  readonly attempts: number;
};

export type DialLockAction =
  | { type: 'STEP'; axisId: string; direction: number }
  | { type: 'SET'; axisId: string; value: number }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };

export type DialLockMachine = PuzzleMachine<DialLockState, DialLockAction> & {
  readonly config: DialLockConfig;
};

function axisStep(axis: DialAxisConfig): number {
  const step = axis.step ?? 1;
  if (!Number.isFinite(step) || step <= 0) {
    throw new Error(`DialAxis "${axis.id}" step must be a positive finite number.`);
  }
  return step;
}

function axisStepCount(axis: DialAxisConfig): number {
  const step = axisStep(axis);
  const count = Math.floor((axis.max - axis.min) / step + 1e-9) + 1;
  if (!Number.isFinite(count) || count < 2) {
    throw new Error(`DialAxis "${axis.id}" must allow at least two discrete values.`);
  }
  return count;
}

function roundAxisNumber(value: number, step: number, min: number): number {
  if (Number.isInteger(step) && Number.isInteger(min)) {
    return Math.round(value);
  }
  return Number(value.toFixed(9));
}

export function normalizeAxisValue(value: number, axis: DialAxisConfig): number {
  const step = axisStep(axis);
  const count = axisStepCount(axis);
  const rawIndex = Math.round((value - axis.min) / step);
  const index = axis.wrap === false
    ? Math.max(0, Math.min(count - 1, rawIndex))
    : ((rawIndex % count) + count) % count;
  return roundAxisNumber(axis.min + index * step, step, axis.min);
}

export function stepAxisValue(current: number, direction: number, axis: DialAxisConfig): number {
  if (direction === 0 || !Number.isFinite(direction)) {
    return normalizeAxisValue(current, axis);
  }
  const step = axisStep(axis);
  return normalizeAxisValue(current + Math.sign(direction) * step, axis);
}

export function axisMatchesTarget(value: number, axis: DialAxisConfig): boolean {
  const step = axisStep(axis);
  const count = axisStepCount(axis);
  const tolerance = axis.tolerance ?? 0;
  const normalizedValue = normalizeAxisValue(value, axis);
  const normalizedTarget = normalizeAxisValue(axis.target, axis);

  if (axis.wrap === false) {
    return Math.abs(normalizedValue - normalizedTarget) <= tolerance + 1e-9;
  }

  const span = count * step;
  const direct = Math.abs(normalizedValue - normalizedTarget);
  const shortest = Math.min(direct, span - direct);
  return shortest <= tolerance + 1e-9;
}

export function axisToAngleRadians(value: number, axis: DialAxisConfig): number {
  const step = axisStep(axis);
  const count = axisStepCount(axis);
  const normalized = normalizeAxisValue(value, axis);
  const index = Math.round((normalized - axis.min) / step);
  return -index * ((Math.PI * 2) / count);
}

export function clockPointToAxisValue(x: number, y: number, axis: DialAxisConfig): number {
  const step = axisStep(axis);
  const count = axisStepCount(axis);
  const clockwiseAngle = (Math.atan2(x, y) + Math.PI * 2) % (Math.PI * 2);
  const index = Math.round(clockwiseAngle / ((Math.PI * 2) / count)) % count;
  return normalizeAxisValue(axis.min + index * step, axis);
}

export function createDialLock(config: DialLockConfig): DialLockMachine {
  const id = assertNonEmptyId(config.id, 'DialLock id');
  if (config.axes.length < 1) {
    throw new Error('DialLock requires at least one axis.');
  }

  const axisMap = new Map<string, DialAxisConfig>();
  const initialRecord: Record<string, number> = {};

  for (const axis of config.axes) {
    const axisId = assertNonEmptyId(axis.id, 'DialAxis id');
    if (axisMap.has(axisId)) {
      throw new Error(`Duplicate DialAxis id: ${axisId}`);
    }
    if (!Number.isFinite(axis.min) || !Number.isFinite(axis.max) || axis.min >= axis.max) {
      throw new Error(`DialAxis "${axisId}" requires finite min < max.`);
    }
    axisStepCount(axis);
    const tolerance = axis.tolerance ?? 0;
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new Error(`DialAxis "${axisId}" tolerance must be a non-negative finite number.`);
    }
    if (!Number.isFinite(axis.initial) || !Number.isFinite(axis.target)) {
      throw new Error(`DialAxis "${axisId}" initial and target must be finite numbers.`);
    }
    axisMap.set(axisId, axis);
    initialRecord[axisId] = normalizeAxisValue(axis.initial, axis);
  }

  const validationMode: DialValidationMode = config.validationMode ?? 'auto-on-match';
  const initialValues = Object.freeze(initialRecord);
  const initialState: DialLockState = Object.freeze({
    values: initialValues,
    status: 'idle',
    attempts: 0,
  });

  const allAxesMatchTarget = (values: Readonly<Record<string, number>>): boolean =>
    config.axes.every((axis) => axisMatchesTarget(values[axis.id], axis));

  const allAxesMatchInitial = (values: Readonly<Record<string, number>>): boolean =>
    config.axes.every((axis) => values[axis.id] === initialValues[axis.id]);

  const applyAxisValue = (
    state: DialLockState,
    axis: DialAxisConfig,
    nextValue: number,
  ): DialLockState => {
    if (nextValue === state.values[axis.id] && state.status !== 'error') {
      return state;
    }

    const values = Object.freeze({ ...state.values, [axis.id]: nextValue });
    if (validationMode === 'auto-on-match' && allAxesMatchTarget(values)) {
      return Object.freeze({
        values,
        status: 'solved',
        attempts: state.attempts,
      });
    }

    return Object.freeze({
      values,
      status: allAxesMatchInitial(values) ? 'idle' : 'active',
      attempts: state.attempts,
    });
  };

  return {
    id,
    family: 'dial',
    config,
    initialState,
    getStatus: (state) => state.status,
    reset: () => initialState,
    dispatch(state, action) {
      if (action.type === 'RESET') {
        if (state.status === 'idle' && state.attempts === 0 && allAxesMatchInitial(state.values)) {
          return state;
        }
        return initialState;
      }

      if (state.status === 'solved') {
        return state;
      }

      switch (action.type) {
        case 'STEP': {
          if (action.direction === 0 || !Number.isFinite(action.direction)) return state;
          const axis = axisMap.get(action.axisId);
          if (!axis) return state;
          const nextValue = stepAxisValue(state.values[axis.id], action.direction, axis);
          return applyAxisValue(state, axis, nextValue);
        }
        case 'SET': {
          if (!Number.isFinite(action.value)) return state;
          const axis = axisMap.get(action.axisId);
          if (!axis) return state;
          const nextValue = normalizeAxisValue(action.value, axis);
          return applyAxisValue(state, axis, nextValue);
        }
        case 'SUBMIT': {
          const solved = allAxesMatchTarget(state.values);
          return Object.freeze({
            values: state.values,
            status: solved ? 'solved' : 'error',
            attempts: state.attempts + 1,
          });
        }
      }
    },
  };
}
