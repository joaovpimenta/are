import { assertNonEmptyId, type PuzzleMachine, type PuzzleStatus } from './contract';

export type CodeCharset = 'digits' | 'text';
export type CodeNormalizeMode = 'exact' | 'trim-lower';
export type CodeValidationMode = 'manual-submit' | 'auto-on-length';

export type CodeFieldConfig = {
  readonly id: string;
  readonly label: string;
  readonly solution: string;
  readonly charset?: CodeCharset;
  readonly maxLength?: number;
  readonly masked?: boolean;
};

export type CodeLockConfig = {
  readonly id: string;
  readonly fields: readonly CodeFieldConfig[];
  readonly normalize?: CodeNormalizeMode;
  readonly locale?: string;
  readonly validationMode?: CodeValidationMode;
};

export type CodeLockState = {
  readonly values: Readonly<Record<string, string>>;
  readonly status: PuzzleStatus;
  readonly attempts: number;
};

export type CodeLockAction =
  | { type: 'SET_FIELD'; fieldId: string; value: string }
  | { type: 'APPEND'; fieldId: string; char: string }
  | { type: 'BACKSPACE'; fieldId: string }
  | { type: 'CLEAR'; fieldId?: string }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };

export type CodeLockMachine = PuzzleMachine<CodeLockState, CodeLockAction> & {
  readonly config: CodeLockConfig;
};

export function normalizeCodeValue(
  raw: string,
  mode: CodeNormalizeMode,
  locale = 'pt-BR',
): string {
  return mode === 'trim-lower' ? raw.trim().toLocaleLowerCase(locale) : raw;
}

function sanitizeFieldInput(raw: string, field: CodeFieldConfig): string {
  let next = field.charset === 'digits' ? raw.replace(/\D/g, '') : raw;
  if (field.maxLength !== undefined) {
    next = next.slice(0, field.maxLength);
  }
  return next;
}

function emptyValues(fields: readonly CodeFieldConfig[]): Readonly<Record<string, string>> {
  return Object.freeze(Object.fromEntries(fields.map((field) => [field.id, ''])));
}

function areAllFieldsEmpty(values: Readonly<Record<string, string>>, fields: readonly CodeFieldConfig[]): boolean {
  return fields.every((field) => (values[field.id] ?? '').length === 0);
}

function fieldNormalization(config: CodeLockConfig, field: CodeFieldConfig): CodeNormalizeMode {
  return config.normalize ?? (field.charset === 'digits' ? 'exact' : 'trim-lower');
}

function matchesCodeSolution(values: Readonly<Record<string, string>>, config: CodeLockConfig): boolean {
  const locale = config.locale ?? 'pt-BR';
  return config.fields.every((field) => {
    const mode = fieldNormalization(config, field);
    return normalizeCodeValue(values[field.id] ?? '', mode, locale)
      === normalizeCodeValue(field.solution, mode, locale);
  });
}

function autoLengthReached(values: Readonly<Record<string, string>>, fields: readonly CodeFieldConfig[]): boolean {
  return fields.every((field) => {
    const targetLen = field.maxLength ?? field.solution.length;
    return (values[field.id] ?? '').length >= targetLen;
  });
}

export function createCodeLock(config: CodeLockConfig): CodeLockMachine {
  const id = assertNonEmptyId(config.id, 'CodeLock id');
  if (config.fields.length < 1) {
    throw new Error('CodeLock requires at least one field.');
  }

  const fieldMap = new Map<string, CodeFieldConfig>();
  for (const field of config.fields) {
    const fieldId = assertNonEmptyId(field.id, 'CodeLock field id');
    if (fieldMap.has(fieldId)) {
      throw new Error(`Duplicate CodeLock field id: ${fieldId}`);
    }
    if (!field.solution) {
      throw new Error(`CodeLock field "${fieldId}" requires a non-empty solution.`);
    }
    if (field.maxLength !== undefined && (!Number.isInteger(field.maxLength) || field.maxLength <= 0)) {
      throw new Error(`CodeLock field "${fieldId}" maxLength must be a positive integer.`);
    }
    fieldMap.set(fieldId, field);
  }

  const initialValues = emptyValues(config.fields);
  const initialState: CodeLockState = Object.freeze({
    values: initialValues,
    status: 'idle',
    attempts: 0,
  });

  const applyFieldValue = (
    state: CodeLockState,
    fieldId: string,
    rawNextValue: string,
  ): CodeLockState => {
    const field = fieldMap.get(fieldId);
    if (!field) return state;

    const nextFieldValue = sanitizeFieldInput(rawNextValue, field);
    if (nextFieldValue === state.values[fieldId] && state.status !== 'error') {
      return state;
    }

    const nextValues = Object.freeze({ ...state.values, [fieldId]: nextFieldValue });
    if (areAllFieldsEmpty(nextValues, config.fields)) {
      return Object.freeze({
        values: nextValues,
        status: 'idle',
        attempts: state.attempts,
      });
    }

    if (config.validationMode === 'auto-on-length' && autoLengthReached(nextValues, config.fields)) {
      const solved = matchesCodeSolution(nextValues, config);
      return Object.freeze({
        values: nextValues,
        status: solved ? 'solved' : 'error',
        attempts: state.attempts + 1,
      });
    }

    return Object.freeze({
      values: nextValues,
      status: 'active',
      attempts: state.attempts,
    });
  };

  return {
    id,
    family: 'code',
    config,
    initialState,
    getStatus: (state) => state.status,
    reset: () => initialState,
    dispatch(state, action) {
      if (action.type === 'RESET') {
        if (state.status === 'idle' && state.attempts === 0 && areAllFieldsEmpty(state.values, config.fields)) {
          return state;
        }
        return initialState;
      }

      if (state.status === 'solved') {
        return state;
      }

      switch (action.type) {
        case 'SET_FIELD':
          return applyFieldValue(state, action.fieldId, action.value);
        case 'APPEND': {
          const current = state.values[action.fieldId];
          if (current === undefined) return state;
          return applyFieldValue(state, action.fieldId, `${current}${action.char}`);
        }
        case 'BACKSPACE': {
          const current = state.values[action.fieldId];
          if (current === undefined || current.length === 0) return state;
          return applyFieldValue(state, action.fieldId, current.slice(0, -1));
        }
        case 'CLEAR': {
          if (action.fieldId !== undefined) {
            if (!fieldMap.has(action.fieldId)) return state;
            return applyFieldValue(state, action.fieldId, '');
          }
          if (areAllFieldsEmpty(state.values, config.fields) && state.status === 'idle') {
            return state;
          }
          return Object.freeze({
            values: initialValues,
            status: 'idle',
            attempts: state.attempts,
          });
        }
        case 'SUBMIT': {
          if (areAllFieldsEmpty(state.values, config.fields)) {
            return state;
          }
          const solved = matchesCodeSolution(state.values, config);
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
