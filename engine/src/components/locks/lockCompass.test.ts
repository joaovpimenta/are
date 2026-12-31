// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectCompassPermissionState,
  extractCompassSolution,
  formatCompassReadout,
  isCompassSequenceSolved,
  readCompassHeadingFromEvent,
  requestCompassAccess,
  useCompassAutoSubmit,
  useCompassSensor,
  type DeviceOrientationPermissionConstructor,
} from './lockCompass';

const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'DeviceOrientationEvent');

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (originalDescriptor) {
    Object.defineProperty(window, 'DeviceOrientationEvent', originalDescriptor);
  } else {
    delete (window as unknown as Record<string, unknown>).DeviceOrientationEvent;
  }
});

describe('lockCompass helpers', () => {
  it('extracts only valid compass directions from solution definitions', () => {
    expect(extractCompassSolution(['N', 'INVALID', 'SE', 'O'])).toEqual(['N', 'SE', 'O']);
    expect(extractCompassSolution('N')).toEqual([]);
  });

  it('detects permission state and handles request fallbacks', async () => {
    expect(detectCompassPermissionState(undefined)).toBe('unsupported');
    const implicit = class extends Event {} as unknown as DeviceOrientationPermissionConstructor;
    expect(detectCompassPermissionState(implicit)).toBe('granted');
    await expect(requestCompassAccess(undefined)).resolves.toBe('unsupported');
    await expect(requestCompassAccess(implicit)).resolves.toBe('granted');

    const grantedApi = {
      requestPermission: vi.fn(async () => 'granted' as const),
    } as unknown as DeviceOrientationPermissionConstructor;
    expect(detectCompassPermissionState(grantedApi)).toBe('prompt');
    await expect(requestCompassAccess(grantedApi)).resolves.toBe('granted');

    const deniedApi = {
      requestPermission: vi.fn(async () => 'denied' as const),
    } as unknown as DeviceOrientationPermissionConstructor;
    await expect(requestCompassAccess(deniedApi)).resolves.toBe('denied');

    const throwingApi = {
      requestPermission: vi.fn(async () => {
        throw new Error('blocked');
      }),
    } as unknown as DeviceOrientationPermissionConstructor;
    await expect(requestCompassAccess(throwingApi)).resolves.toBe('denied');
  });

  it('reads headings from orientation events and checks solved state', () => {
    const event = Object.assign(new Event('deviceorientationabsolute'), {
      alpha: 270,
      absolute: true,
    });
    expect(readCompassHeadingFromEvent(event)).toBe(90);

    expect(isCompassSequenceSolved(['N', 'NE'], ['N', 'NE'], 'active')).toBe(true);
    expect(isCompassSequenceSolved(['N', 'NE'], ['N', 'NE'], 'solved')).toBe(false);
    expect(isCompassSequenceSolved(['N'], ['N', 'NE'], 'active')).toBe(false);
    expect(isCompassSequenceSolved([], [], 'active')).toBe(false);
  });

  it('formats compass readouts across permission and heading states', () => {
    expect(formatCompassReadout('prompt', null, 'N')).toBe('PERMISSÃO NECESSÁRIA · MAGNETÔMETRO');
    expect(formatCompassReadout('denied', null, 'N')).toBe('PERMISSÃO NEGADA · USE O CONTROLE ALTERNATIVO');
    expect(formatCompassReadout('unsupported', null, 'N')).toBe('BÚSSOLA INDISPONÍVEL · USE O CONTROLE ALTERNATIVO');
    expect(formatCompassReadout('granted', null, 'N')).toBe('AGUARDANDO NORTE MAGNÉTICO…');
    expect(formatCompassReadout('granted', 45.2, 'E')).toBe('045° · NE · ALVO E');
    expect(formatCompassReadout('granted', 0, null)).toBe('000° · N · ALVO CONCLUÍDO');
  });
});

describe('compass hooks', () => {
  it('requests permission, updates heading from events and cleans up listeners', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const permissionMock = vi.fn(async () => 'granted' as const);

    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      value: class extends Event {
        static requestPermission = permissionMock;
      },
    });

    const { result, unmount } = renderHook(() => useCompassSensor());
    expect(result.current.permission).toBe('prompt');
    expect(addSpy).toHaveBeenCalledWith('deviceorientationabsolute', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('deviceorientation', expect.any(Function));

    await act(async () => {
      await result.current.requestCompass();
    });
    expect(permissionMock).toHaveBeenCalledWith(true);
    expect(result.current.permission).toBe('granted');

    act(() => {
      window.dispatchEvent(
        Object.assign(new Event('deviceorientationabsolute'), { alpha: 315, absolute: true }),
      );
    });
    expect(result.current.heading).toBe(45);

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('deviceorientationabsolute', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('deviceorientation', expect.any(Function));
  });

  it('auto-submits after 250ms when solved and clears the timer on unmount', () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn();

    const { unmount } = renderHook(() =>
      useCompassAutoSubmit(['N', 'E'], ['N', 'E'], 'active', onSubmit),
    );
    vi.advanceTimersByTime(249);
    expect(onSubmit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onSubmit).toHaveBeenCalledOnce();

    const cancelledSubmit = vi.fn();
    const second = renderHook(() =>
      useCompassAutoSubmit(['N', 'E'], ['N', 'E'], 'active', cancelledSubmit),
    );
    second.unmount();
    vi.advanceTimersByTime(300);
    expect(cancelledSubmit).not.toHaveBeenCalled();
    unmount();
  });
});
