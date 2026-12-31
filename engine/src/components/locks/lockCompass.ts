import { useEffect, useState } from 'react';
import {
  compassDirectionForHeading,
  headingFromOrientation,
  isCompassDirection,
  type CompassDirection,
} from '../../input/deviceCompass';
import type { LockValue } from '../../mechanisms/locks';
import type { LockVisualStatus } from './LockObject3D';

export type CompassDeviceOrientationEvent = DeviceOrientationEvent & {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

export type DeviceOrientationPermissionConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: (absolute?: boolean) => Promise<'granted' | 'denied'>;
};

export type CompassPermissionState = 'checking' | 'prompt' | 'granted' | 'denied' | 'unsupported';

type CompassWindow = typeof window & {
  DeviceOrientationEvent?: DeviceOrientationPermissionConstructor;
};

const PERMISSION_READOUTS: Partial<Record<CompassPermissionState, string>> = {
  prompt: 'PERMISSÃO NECESSÁRIA · MAGNETÔMETRO',
  denied: 'PERMISSÃO NEGADA · USE O CONTROLE ALTERNATIVO',
  unsupported: 'BÚSSOLA INDISPONÍVEL · USE O CONTROLE ALTERNATIVO',
};

export function extractCompassSolution(solution: LockValue): CompassDirection[] {
  if (!Array.isArray(solution)) return [];
  return solution.filter(
    (value): value is CompassDirection => typeof value === 'string' && isCompassDirection(value),
  );
}

export function getDeviceOrientationConstructor(): DeviceOrientationPermissionConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as CompassWindow).DeviceOrientationEvent;
}

export function detectCompassPermissionState(
  constructor: DeviceOrientationPermissionConstructor | undefined,
): CompassPermissionState {
  if (!constructor) return 'unsupported';
  return typeof constructor.requestPermission === 'function' ? 'prompt' : 'granted';
}

export async function requestCompassAccess(
  constructor: DeviceOrientationPermissionConstructor | undefined,
): Promise<CompassPermissionState> {
  if (!constructor) return 'unsupported';
  if (typeof constructor.requestPermission !== 'function') return 'granted';
  try {
    const result = await constructor.requestPermission(true);
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

function resolveScreenOrientationAngle(rawEvent: Event): number {
  if (typeof window === 'undefined') return 0;
  const isNative = typeof window.DeviceOrientationEvent === 'function'
    && rawEvent instanceof window.DeviceOrientationEvent;
  if (!isNative) return 0;
  return window.screen.orientation?.angle ?? 0;
}

export function readCompassHeadingFromEvent(rawEvent: Event): number | null {
  const event = rawEvent as CompassDeviceOrientationEvent;
  return headingFromOrientation({
    alpha: event.alpha,
    absolute: event.absolute,
    eventType: rawEvent.type,
    webkitCompassHeading: event.webkitCompassHeading,
    webkitCompassAccuracy: event.webkitCompassAccuracy,
  }, resolveScreenOrientationAngle(rawEvent));
}

export function isCompassSequenceSolved(
  sequence: readonly string[],
  solution: readonly string[],
  status: LockVisualStatus,
): boolean {
  if (status === 'solved' || solution.length === 0) return false;
  if (sequence.length !== solution.length) return false;
  return sequence.every((value, index) => value === solution[index]);
}

export function formatCompassReadout(
  permission: CompassPermissionState,
  heading: number | null,
  nextTarget: string | null,
): string {
  const blocked = PERMISSION_READOUTS[permission];
  if (blocked) return blocked;
  if (heading === null) return 'AGUARDANDO NORTE MAGNÉTICO…';
  const currentDirection = compassDirectionForHeading(heading);
  const degrees = Math.round(heading).toString().padStart(3, '0');
  return `${degrees}° · ${currentDirection} · ALVO ${nextTarget ?? 'CONCLUÍDO'}`;
}

export function useCompassSensor() {
  const [permission, setPermission] = useState<CompassPermissionState>('checking');
  const [heading, setHeading] = useState<number | null>(null);

  useEffect(() => {
    setPermission(detectCompassPermissionState(getDeviceOrientationConstructor()));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOrientation = (rawEvent: Event) => {
      const nextHeading = readCompassHeadingFromEvent(rawEvent);
      if (nextHeading !== null) setHeading(nextHeading);
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation);
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const requestCompass = async () => {
    const nextPermission = await requestCompassAccess(getDeviceOrientationConstructor());
    setPermission(nextPermission);
  };

  return { permission, heading, requestCompass };
}

export function useCompassAutoSubmit(
  sequence: readonly string[],
  solution: readonly string[],
  status: LockVisualStatus,
  onSubmit: () => void,
): void {
  useEffect(() => {
    if (!isCompassSequenceSolved(sequence, solution, status)) return;
    const timer = window.setTimeout(onSubmit, 250);
    return () => window.clearTimeout(timer);
  }, [onSubmit, sequence, solution, status]);
}
