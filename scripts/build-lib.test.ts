import { describe, expect, it } from 'vitest';
import { labRouteIndex, validateAdventureManifest } from './build-lib.mjs';

describe('build assembly', () => {
  it('validates and normalizes an Adventure manifest', () => {
    expect(validateAdventureManifest({
      id: 'echo-station',
      title: ' Echo Station ',
      description: ' Restores a carrier. ',
      package: '@are/adventure-echo-station',
      entry: 'src/main.tsx',
    })).toMatchObject({ title: 'Echo Station', description: 'Restores a carrier.' });
  });

  it('rejects ids that cannot become stable routes', () => {
    expect(() => validateAdventureManifest({ id: '../escape', title: 'x', description: 'x', package: 'x', entry: 'x' }))
      .toThrow(/kebab-case/);
  });

  it('rewrites Lab assets for direct nested routes', () => {
    expect(labRouteIndex('<link rel="stylesheet" href="../folio/base.css">'))
      .toBe('<link rel="stylesheet" href="../../folio/base.css">');
    expect(labRouteIndex('<link rel="modulepreload" href="../players/shared.js">'))
      .toBe('<link rel="modulepreload" href="../../players/shared.js">');
    expect(labRouteIndex('<script src="./assets/app.js"></script>'))
      .toBe('<script src="../assets/app.js"></script>');
  });

  it('keeps standalone adventure builds as the default', () => {
    const manifest = { id: 'safe', title: 'Safe', description: 'Safe', package: '@are/safe', entry: 'src/main.tsx' };
    expect(validateAdventureManifest(manifest).sharedPlayer).toBe(false);
    expect(validateAdventureManifest({ ...manifest, sharedPlayer: true }).sharedPlayer).toBe(true);
    expect(() => validateAdventureManifest({ ...manifest, sharedPlayer: 'false' })).toThrow(/boolean/);
  });

  it('requires all catalog fields before assembly', () => {
    expect(() => validateAdventureManifest({ id: 'safe', title: 'Safe' }))
      .toThrow(/description/);
  });
});
