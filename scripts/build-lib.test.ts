import { describe, expect, it } from 'vitest';
import { labRouteIndex, pnpmBuildCommand, validateAdventureManifest } from './build-lib.mjs';

describe('workspace build invocation', () => {
  it.each(['/opt/pnpm', 'C:\\Program Files\\pnpm.exe'])('runs %s directly', (cli) => {
    expect(pnpmBuildCommand(cli, '@are/site')).toEqual({
      file: cli, args: ['--filter', '@are/site', 'build'],
    });
  });

  it.each(['/opt/pnpm.cjs', 'C:\\Program Files\\pnpm.js', '/opt/pnpm.mjs'])('runs %s through Node', (cli) => {
    expect(pnpmBuildCommand(cli, '@are/lab')).toEqual({
      file: process.execPath, args: [cli, '--filter', '@are/lab', 'build'],
    });
  });

  it('uses PATH when the build starts outside a package script', () => {
    expect(pnpmBuildCommand(undefined, '@are/adventure-echo-station')).toEqual({
      file: 'pnpm', args: ['--filter', '@are/adventure-echo-station', 'build'],
    });
  });
});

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
    expect(labRouteIndex('<script src="./assets/app.js"></script>'))
      .toBe('<script src="../assets/app.js"></script>');
  });

  it('requires all catalog fields before assembly', () => {
    expect(() => validateAdventureManifest({ id: 'safe', title: 'Safe' }))
      .toThrow(/description/);
  });
});
