import { assertNonEmptyId, type PuzzleMachine, type PuzzleStatus } from './contract';

export type GeoPoint = {
  readonly latitude: number;
  readonly longitude: number;
};

export type PlanarPoint = {
  readonly x: number;
  readonly y: number;
};

export type TargetPoint = GeoPoint | PlanarPoint;
export type TargetInputMode = 'virtual-map' | 'device-gps';

export type GeoTargetLockConfig = {
  readonly id: string;
  readonly space: 'geo-haversine';
  readonly target: GeoPoint;
  readonly tolerance: number;
  readonly inputMode: TargetInputMode;
  readonly mapSpanDegrees?: number;
  readonly allowSimulation?: boolean;
};

export type PlanarTargetLockConfig = {
  readonly id: string;
  readonly space: 'planar-2d';
  readonly target: PlanarPoint;
  readonly tolerance: number;
  readonly inputMode: 'virtual-map';
  readonly allowSimulation?: boolean;
};

export type TargetLockConfig = GeoTargetLockConfig | PlanarTargetLockConfig;

export type TargetLockState = {
  readonly selected: TargetPoint | null;
  readonly distance: number | null;
  readonly status: PuzzleStatus;
  readonly attempts: number;
};

export type TargetLockAction =
  | { type: 'SELECT_POINT'; point: TargetPoint }
  | { type: 'SELECT_RAW_COORDS'; raw: string }
  | { type: 'SIMULATE_TARGET' }
  | { type: 'SUBMIT' }
  | { type: 'CLEAR' }
  | { type: 'RESET' };

export type TargetLockMachine = PuzzleMachine<TargetLockState, TargetLockAction> & {
  readonly config: TargetLockConfig;
};

function isValidGeoPoint(point: TargetPoint): point is GeoPoint {
  if (!('latitude' in point) || !('longitude' in point)) return false;
  const { latitude, longitude } = point;
  return Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180;
}

function isValidPlanarPoint(point: TargetPoint): point is PlanarPoint {
  if (!('x' in point) || !('y' in point)) return false;
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

export function parseGeoCoordinates(raw: string): GeoPoint | null {
  const parts = raw.split(',');
  if (parts.length !== 2) return null;
  const [rawLat, rawLng] = parts.map((part) => part.trim());
  if (rawLat.length === 0 || rawLng.length === 0) return null;
  const latitude = Number(rawLat);
  const longitude = Number(rawLng);
  const candidate: GeoPoint = { latitude, longitude };
  return isValidGeoPoint(candidate) ? Object.freeze(candidate) : null;
}

export function formatGeoCoordinates(point: GeoPoint, decimals = 5): string {
  return `${point.latitude.toFixed(decimals)},${point.longitude.toFixed(decimals)}`;
}

export function haversineMeters(from: GeoPoint, to: GeoPoint): number {
  const earthRadius = 6_371_000;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude))
    * Math.sin(longitudeDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function planarDistance(from: PlanarPoint, to: PlanarPoint): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

export function projectVirtualMapPoint(
  horizontal: number,
  vertical: number,
  center: GeoPoint,
  spanDegrees = 0.04,
): GeoPoint {
  const h = Math.max(0, Math.min(1, horizontal));
  const v = Math.max(0, Math.min(1, vertical));
  const latitude = Math.max(-90, Math.min(90, center.latitude + (0.5 - v) * spanDegrees));
  const longitude = Math.max(-180, Math.min(180, center.longitude + (h - 0.5) * spanDegrees));
  return Object.freeze({ latitude, longitude });
}

export function unprojectVirtualMapPoint(
  point: GeoPoint,
  center: GeoPoint,
  spanDegrees = 0.04,
): { readonly horizontal: number; readonly vertical: number } {
  if (!Number.isFinite(spanDegrees) || spanDegrees <= 0) {
    return Object.freeze({ horizontal: 0.5, vertical: 0.5 });
  }
  const horizontal = Math.max(0, Math.min(1, 0.5 + (point.longitude - center.longitude) / spanDegrees));
  const vertical = Math.max(0, Math.min(1, 0.5 - (point.latitude - center.latitude) / spanDegrees));
  return Object.freeze({ horizontal, vertical });
}

function pointsEqual(left: TargetPoint | null, right: TargetPoint): boolean {
  if (!left) return false;
  if ('latitude' in left && 'latitude' in right) {
    return left.latitude === right.latitude && left.longitude === right.longitude;
  }
  if ('x' in left && 'x' in right) {
    return left.x === right.x && left.y === right.y;
  }
  return false;
}

export function createTargetLock(config: TargetLockConfig): TargetLockMachine {
  const id = assertNonEmptyId(config.id, 'TargetLock id');
  if (!Number.isFinite(config.tolerance) || config.tolerance < 0) {
    throw new Error('TargetLock tolerance must be a non-negative finite number.');
  }
  if (config.space === 'geo-haversine') {
    if (!isValidGeoPoint(config.target)) {
      throw new Error('TargetLock geo-haversine target must have valid latitude/longitude.');
    }
    if (config.mapSpanDegrees !== undefined && (!Number.isFinite(config.mapSpanDegrees) || config.mapSpanDegrees <= 0)) {
      throw new Error('TargetLock mapSpanDegrees must be a positive finite number.');
    }
  } else if (!isValidPlanarPoint(config.target)) {
    throw new Error('TargetLock planar-2d target must have finite x/y coordinates.');
  }

  const initialState: TargetLockState = Object.freeze({
    selected: null,
    distance: null,
    status: 'idle',
    attempts: 0,
  });

  const computeDistance = (point: TargetPoint): number | null => {
    if (config.space === 'geo-haversine') {
      return isValidGeoPoint(point) ? haversineMeters(point, config.target) : null;
    }
    return isValidPlanarPoint(point) ? planarDistance(point, config.target) : null;
  };

  const selectPoint = (state: TargetLockState, point: TargetPoint): TargetLockState => {
    const distance = computeDistance(point);
    if (distance === null) return state;
    if (pointsEqual(state.selected, point) && state.status === 'active') return state;
    const frozenPoint = 'latitude' in point
      ? Object.freeze({ latitude: point.latitude, longitude: point.longitude })
      : Object.freeze({ x: point.x, y: point.y });
    return Object.freeze({
      selected: frozenPoint,
      distance,
      status: 'active',
      attempts: state.attempts,
    });
  };

  return {
    id,
    family: 'target',
    config,
    initialState,
    getStatus: (state) => state.status,
    reset: () => initialState,
    dispatch(state, action) {
      if (action.type === 'RESET') {
        if (state.selected === null && state.distance === null && state.status === 'idle' && state.attempts === 0) {
          return state;
        }
        return initialState;
      }

      if (state.status === 'solved') {
        return state;
      }

      switch (action.type) {
        case 'SELECT_POINT':
          return selectPoint(state, action.point);
        case 'SELECT_RAW_COORDS': {
          if (config.space !== 'geo-haversine') return state;
          const parsed = parseGeoCoordinates(action.raw);
          if (!parsed) return state;
          return selectPoint(state, parsed);
        }
        case 'SIMULATE_TARGET': {
          if (!config.allowSimulation) return state;
          return selectPoint(state, config.target);
        }
        case 'SUBMIT': {
          if (state.selected === null || state.distance === null) return state;
          const solved = state.distance <= config.tolerance;
          return Object.freeze({
            selected: state.selected,
            distance: state.distance,
            status: solved ? 'solved' : 'error',
            attempts: state.attempts + 1,
          });
        }
        case 'CLEAR': {
          if (state.selected === null && state.status === 'idle') return state;
          return Object.freeze({
            selected: null,
            distance: null,
            status: 'idle',
            attempts: state.attempts,
          });
        }
      }
    },
  };
}
