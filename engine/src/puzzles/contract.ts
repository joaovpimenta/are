export type PuzzleStatus = 'idle' | 'active' | 'error' | 'solved';

export type PuzzleFamily = 'code' | 'sequence' | 'toggle' | 'dial' | 'target';

export interface PuzzleMachine<State extends { readonly status: PuzzleStatus }, Action> {
  readonly id: string;
  readonly family: PuzzleFamily;
  readonly initialState: State;
  dispatch(state: State, action: Action): State;
  getStatus(state: State): PuzzleStatus;
  reset(): State;
}

export function assertNonEmptyId(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  return trimmed;
}
