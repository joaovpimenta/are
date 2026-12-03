import { describe, expect, it } from 'vitest';
import {
  createTargetLock,
  formatGeoCoordinates,
  haversineMeters,
  parseGeoCoordinates,
  planarDistance,
  projectVirtualMapPoint,
  unprojectVirtualMapPoint,
} from './target';

describe('TargetLock', () => {
  it('strictly parses coordinates and validates boundary latitudes/longitudes', () => {
    expect(parseGeoCoordinates('')).toBeNull();
    expect(parseGeoCoordinates(',')).toBeNull();
    expect(parseGeoCoordinates('-19.92,')).toBeNull();
    expect(parseGeoCoordinates('-91,0')).toBeNull();
    expect(parseGeoCoordinates('90.0001,0')).toBeNull();
    expect(parseGeoCoordinates('0,181')).toBeNull();
    expect(parseGeoCoordinates('0,-180.0001')).toBeNull();
    expect(parseGeoCoordinates('NaN,10')).toBeNull();
    expect(parseGeoCoordinates('Infinity,10')).toBeNull();
    expect(parseGeoCoordinates('abc,10')).toBeNull();
    expect(parseGeoCoordinates('1,2,3')).toBeNull();

    expect(parseGeoCoordinates('-90, -180')).toEqual({ latitude: -90, longitude: -180 });
    expect(parseGeoCoordinates('90, 180')).toEqual({ latitude: 90, longitude: 180 });
    expect(parseGeoCoordinates(' -19.9245 , -43.9352 ')).toEqual({
      latitude: -19.9245,
      longitude: -43.9352,
    });
  });

  it('projects and unprojects virtual map points symmetrically and computes Haversine meters accurately', () => {
    const center = { latitude: -19.9245, longitude: -43.9352 };
    expect(formatGeoCoordinates(center, 4)).toBe('-19.9245,-43.9352');
    expect(haversineMeters(center, center)).toBe(0);
    expect(projectVirtualMapPoint(0.5, 0.5, center)).toEqual(center);

    // 1 degree of latitude is ~111,195 m
    const oneDegNorth = { latitude: 1, longitude: 0 };
    const equatorOrigin = { latitude: 0, longitude: 0 };
    expect(haversineMeters(equatorOrigin, oneDegNorth)).toBeCloseTo(111_195, -2);

    const projected = projectVirtualMapPoint(0.25, 0.75, center, 0.04);
    const unprojected = unprojectVirtualMapPoint(projected, center, 0.04);
    expect(unprojected.horizontal).toBeCloseTo(0.25, 6);
    expect(unprojected.vertical).toBeCloseTo(0.75, 6);

    // Clamps out-of-bounds map projection ratios
    const clamped = projectVirtualMapPoint(-2, 5, center, 0.04);
    expect(clamped).toEqual(projectVirtualMapPoint(0, 1, center, 0.04));
    expect(planarDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it('validates geo config invariants, tolerance boundaries, simulation guards, and reset/clear semantics', () => {
    expect(() => createTargetLock({
      id: ' ',
      space: 'geo-haversine',
      inputMode: 'device-gps',
      target: { latitude: 0, longitude: 0 },
      tolerance: 100,
    })).toThrow(/non-empty/);

    expect(() => createTargetLock({
      id: 'bad-tol',
      space: 'geo-haversine',
      inputMode: 'device-gps',
      target: { latitude: 0, longitude: 0 },
      tolerance: -1,
    })).toThrow(/non-negative/);

    const target = { latitude: -19.9323, longitude: -43.9376 };
    const machine = createTargetLock({
      id: 'gps',
      space: 'geo-haversine',
      inputMode: 'device-gps',
      target,
      tolerance: 150,
      allowSimulation: false,
    });

    let state = machine.initialState;
    expect(machine.dispatch(state, { type: 'SUBMIT' })).toBe(state);
    expect(machine.dispatch(state, { type: 'SIMULATE_TARGET' })).toBe(state);
    expect(machine.dispatch(state, { type: 'SELECT_POINT', point: { latitude: 100, longitude: 0 } })).toBe(state);
    expect(machine.dispatch(state, { type: 'SELECT_RAW_COORDS', raw: 'invalid' })).toBe(state);

    // Far away -> error & attempts incremented
    state = machine.dispatch(state, { type: 'SELECT_RAW_COORDS', raw: '-19.9200,-43.9376' });
    expect(state.status).toBe('active');
    expect(state.distance).toBeGreaterThan(1000);
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('error');
    expect(state.attempts).toBe(1);

    // CLEAR preserves attempts and resets selection
    state = machine.dispatch(state, { type: 'CLEAR' });
    expect(state.selected).toBeNull();
    expect(state.status).toBe('idle');
    expect(state.attempts).toBe(1);

    // Within 150m (~111m per 0.001 deg lat)
    state = machine.dispatch(state, { type: 'SELECT_RAW_COORDS', raw: '-19.9333,-43.9376' });
    expect(state.distance).toBeLessThanOrEqual(150);
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');
    expect(state.attempts).toBe(2);
    expect(machine.dispatch(state, { type: 'CLEAR' })).toBe(state);

    // RESET clears attempts too
    expect(machine.dispatch(state, { type: 'RESET' })).toBe(machine.initialState);
  });

  it('supports exact tolerance equality boundary, planar-2d space, and allowSimulation=true', () => {
    const machine = createTargetLock({
      id: 'radar',
      space: 'planar-2d',
      inputMode: 'virtual-map',
      target: { x: 10, y: 20 },
      tolerance: 5,
      allowSimulation: true,
    });

    // Exactly at tolerance distance (3-4-5 triangle)
    let state = machine.dispatch(machine.initialState, { type: 'SELECT_POINT', point: { x: 13, y: 24 } });
    expect(state.distance).toBe(5);
    state = machine.dispatch(state, { type: 'SUBMIT' });
    expect(state.status).toBe('solved');

    const sim = machine.dispatch(machine.initialState, { type: 'SIMULATE_TARGET' });
    expect(sim.distance).toBe(0);
    expect(machine.dispatch(sim, { type: 'SUBMIT' }).status).toBe('solved');
  });
});
