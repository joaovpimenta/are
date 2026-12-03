import { assertNonEmptyId, type PuzzleMachine, type PuzzleStatus } from './contract';

export type ToggleValidationMode = 'auto-on-match' | 'manual-submit';

export type ToggleItem = {
  readonly id: string;
  readonly label: string;
  readonly initialActive?: boolean;
};

export type ToggleLockConfig = {
  readonly id: string;
  readonly items: readonly ToggleItem[];
  readonly solution: readonly string[];
  readonly validationMode?: ToggleValidationMode;
  readonly columns?: number;
};

export type ToggleLockState = {
  readonly activeIds: readonly string[];
  readonly status: PuzzleStatus;
  readonly attempts: number;
};

export type ToggleLockAction =
  | { type: 'TOGGLE'; itemId: string }
  | { type: 'SET'; itemId: string; active: boolean }
  | { type: 'SUBMIT' }
  | { type: 'CLEAR' }
  | { type: 'RESET' };

export type ToggleLockMachine = PuzzleMachine<ToggleLockState, ToggleLockAction> & {
  readonly config: ToggleLockConfig;
};

function setsEqual(left: ReadonlySet<string>, right: ReadonlySet<string>): boolean {
  if (left.size !== right.size) return false;
  for (const id of left) {
    if (!right.has(id)) return false;
  }
  return true;
}

function canonicalList(items: readonly ToggleItem[], activeSet: ReadonlySet<string>): readonly string[] {
  return Object.freeze(items.filter((item) => activeSet.has(item.id)).map((item) => item.id));
}

export function createToggleLock(config: ToggleLockConfig): ToggleLockMachine {
  const id = assertNonEmptyId(config.id, 'ToggleLock id');
  if (config.items.length < 1) {
    throw new Error('ToggleLock requires at least one item.');
  }

  const itemIds = new Set<string>();
  const initialSet = new Set<string>();
  for (const item of config.items) {
    const itemId = assertNonEmptyId(item.id, 'ToggleLock item id');
    if (itemIds.has(itemId)) {
      throw new Error(`Duplicate ToggleLock item id: ${itemId}`);
    }
    itemIds.add(itemId);
    if (item.initialActive) {
      initialSet.add(itemId);
    }
  }

  const solutionSet = new Set<string>();
  for (const solutionId of config.solution) {
    if (!itemIds.has(solutionId)) {
      throw new Error(`ToggleLock solution references unknown item "${solutionId}".`);
    }
    solutionSet.add(solutionId);
  }

  const validationMode: ToggleValidationMode = config.validationMode ?? 'auto-on-match';
  const initialActiveIds = canonicalList(config.items, initialSet);
  const initialState: ToggleLockState = Object.freeze({
    activeIds: initialActiveIds,
    status: 'idle',
    attempts: 0,
  });

  const applyActiveSet = (state: ToggleLockState, nextSet: Set<string>): ToggleLockState => {
    const activeIds = canonicalList(config.items, nextSet);
    if (validationMode === 'auto-on-match' && setsEqual(nextSet, solutionSet)) {
      return Object.freeze({
        activeIds,
        status: 'solved',
        attempts: state.attempts,
      });
    }

    const backToInitial = setsEqual(nextSet, initialSet);
    return Object.freeze({
      activeIds,
      status: backToInitial ? 'idle' : 'active',
      attempts: state.attempts,
    });
  };

  return {
    id,
    family: 'toggle',
    config,
    initialState,
    getStatus: (state) => state.status,
    reset: () => initialState,
    dispatch(state, action) {
      if (action.type === 'RESET') {
        const currentSet = new Set(state.activeIds);
        if (state.status === 'idle' && state.attempts === 0 && setsEqual(currentSet, initialSet)) {
          return state;
        }
        return initialState;
      }

      if (state.status === 'solved') {
        return state;
      }

      switch (action.type) {
        case 'TOGGLE': {
          if (!itemIds.has(action.itemId)) return state;
          const nextSet = new Set(state.activeIds);
          if (nextSet.has(action.itemId)) nextSet.delete(action.itemId);
          else nextSet.add(action.itemId);
          return applyActiveSet(state, nextSet);
        }
        case 'SET': {
          if (!itemIds.has(action.itemId)) return state;
          const nextSet = new Set(state.activeIds);
          const alreadyActive = nextSet.has(action.itemId);
          if (alreadyActive === action.active && state.status !== 'error') {
            return state;
          }
          if (action.active) nextSet.add(action.itemId);
          else nextSet.delete(action.itemId);
          return applyActiveSet(state, nextSet);
        }
        case 'SUBMIT': {
          const solved = setsEqual(new Set(state.activeIds), solutionSet);
          return Object.freeze({
            activeIds: state.activeIds,
            status: solved ? 'solved' : 'error',
            attempts: state.attempts + 1,
          });
        }
        case 'CLEAR': {
          const currentSet = new Set(state.activeIds);
          if (state.status === 'idle' && setsEqual(currentSet, initialSet)) {
            return state;
          }
          return Object.freeze({
            activeIds: initialActiveIds,
            status: 'idle',
            attempts: state.attempts,
          });
        }
      }
    },
  };
}
