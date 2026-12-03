import { assertNonEmptyId, type PuzzleMachine, type PuzzleStatus } from './contract';

export type SequenceLayout = 'list' | 'grid' | 'piano' | 'compass';
export type SequenceValidationMode = 'auto-at-length' | 'manual-submit';

export type SequenceItem = {
  readonly id: string;
  readonly label: string;
  readonly symbol?: string;
  readonly color?: string;
  readonly note?: string;
};

export type SequenceLockConfig = {
  readonly id: string;
  readonly items: readonly SequenceItem[];
  readonly solution: readonly string[];
  readonly allowRepeats?: boolean;
  readonly validationMode?: SequenceValidationMode;
  readonly maxLength?: number;
  readonly layout?: SequenceLayout;
  readonly columns?: number;
};

export type SequenceLockState = {
  readonly selection: readonly string[];
  readonly status: PuzzleStatus;
  readonly attempts: number;
};

export type SequenceLockAction =
  | { type: 'SELECT'; itemId: string }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };

export type SequenceLockMachine = PuzzleMachine<SequenceLockState, SequenceLockAction> & {
  readonly config: SequenceLockConfig;
};

const EMPTY_SELECTION: readonly string[] = Object.freeze([]);

function matchesSequenceSolution(selection: readonly string[], solution: readonly string[]): boolean {
  return selection.length === solution.length
    && selection.every((value, index) => value === solution[index]);
}

export function createSequenceLock(config: SequenceLockConfig): SequenceLockMachine {
  const id = assertNonEmptyId(config.id, 'SequenceLock id');
  if (config.items.length < 2) {
    throw new Error('SequenceLock requires at least two items.');
  }

  const itemIds = new Set<string>();
  for (const item of config.items) {
    const itemId = assertNonEmptyId(item.id, 'SequenceLock item id');
    if (itemIds.has(itemId)) {
      throw new Error(`Duplicate SequenceLock item id: ${itemId}`);
    }
    itemIds.add(itemId);
  }

  if (config.solution.length < 1) {
    throw new Error('SequenceLock requires a non-empty solution.');
  }

  const allowRepeats = config.allowRepeats ?? false;
  for (const solutionId of config.solution) {
    if (!itemIds.has(solutionId)) {
      throw new Error(`SequenceLock solution references unknown item "${solutionId}".`);
    }
  }
  if (!allowRepeats && new Set(config.solution).size !== config.solution.length) {
    throw new Error('SequenceLock solution cannot repeat items when allowRepeats is false.');
  }

  if (
    config.maxLength !== undefined
    && (!Number.isInteger(config.maxLength) || config.maxLength < config.solution.length)
  ) {
    throw new Error('SequenceLock maxLength must be an integer >= solution.length.');
  }

  const validationMode: SequenceValidationMode = config.validationMode ?? 'auto-at-length';
  const effectiveMaxLength = config.maxLength ?? (validationMode === 'auto-at-length' ? config.solution.length : undefined);

  const initialState: SequenceLockState = Object.freeze({
    selection: EMPTY_SELECTION,
    status: 'idle',
    attempts: 0,
  });

  return {
    id,
    family: 'sequence',
    config,
    initialState,
    getStatus: (state) => state.status,
    reset: () => initialState,
    dispatch(state, action) {
      if (action.type === 'RESET') {
        if (state.selection.length === 0 && state.status === 'idle' && state.attempts === 0) {
          return state;
        }
        return initialState;
      }

      if (state.status === 'solved') {
        return state;
      }

      switch (action.type) {
        case 'SELECT': {
          if (state.status === 'error') return state;
          if (!itemIds.has(action.itemId)) return state;
          if (!allowRepeats && state.selection.includes(action.itemId)) return state;
          if (effectiveMaxLength !== undefined && state.selection.length >= effectiveMaxLength) return state;

          const selection = Object.freeze([...state.selection, action.itemId]);
          if (validationMode === 'auto-at-length' && selection.length === config.solution.length) {
            const solved = matchesSequenceSolution(selection, config.solution);
            return Object.freeze({
              selection,
              status: solved ? 'solved' : 'error',
              attempts: state.attempts + 1,
            });
          }

          return Object.freeze({
            selection,
            status: 'active',
            attempts: state.attempts,
          });
        }
        case 'UNDO': {
          if (state.selection.length === 0) return state;
          const selection = Object.freeze(state.selection.slice(0, -1));
          return Object.freeze({
            selection,
            status: selection.length === 0 ? 'idle' : 'active',
            attempts: state.attempts,
          });
        }
        case 'CLEAR': {
          if (state.selection.length === 0 && state.status === 'idle') return state;
          return Object.freeze({
            selection: EMPTY_SELECTION,
            status: 'idle',
            attempts: state.attempts,
          });
        }
        case 'SUBMIT': {
          if (state.selection.length === 0) return state;
          const solved = matchesSequenceSolution(state.selection, config.solution);
          return Object.freeze({
            selection: state.selection,
            status: solved ? 'solved' : 'error',
            attempts: state.attempts + 1,
          });
        }
      }
    },
  };
}
