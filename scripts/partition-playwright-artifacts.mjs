import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';

const source = join(process.cwd(), 'test-results');
const customTarget = process.argv[2];
const defaultInteractionTarget = join(process.cwd(), 'interaction-artifacts');
const defaultSmokeTarget = join(process.cwd(), 'smoke-artifacts');

const groups = [
  ['code', /code|keypad|login/i],
  ['sequence', /sequence|compass|pattern|musical/i],
  ['toggle', /toggle|switch/i],
  ['dial', /dial|tuner|cipher/i],
  ['target', /target|geo|map|gps/i],
  ['primitives', /primitive/i],
  ['scroll', /scroll|overflow|navigation/i],
  ['accessibility', /keyboard|reduced.motion|accessib/i],
  ['smoke', /smoke/i],
];

if (customTarget) {
  await rm(join(process.cwd(), customTarget), { recursive: true, force: true });
} else {
  await rm(defaultInteractionTarget, { recursive: true, force: true });
  await rm(defaultSmokeTarget, { recursive: true, force: true });
}

async function collectTestEntries(dir, inheritedMatches = []) {
  let dirents;
  try {
    dirents = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }

  const collected = [];
  for (const dirent of dirents) {
    if (!dirent.isDirectory()) continue;
    const fullPath = join(dir, dirent.name);
    const name = basename(dirent.name);
    const directMatches = groups.filter(([, pattern]) => pattern.test(name));
    const matchedGroups = directMatches.length > 0 ? directMatches : inheritedMatches;

    let children = [];
    try {
      children = await readdir(fullPath, { withFileTypes: true });
    } catch {
      // ignore
    }

    const hasFiles = children.some((c) => c.isFile());
    const hasSubdirs = children.some((c) => c.isDirectory());

    if (matchedGroups.length > 0 && hasFiles) {
      collected.push({ sourcePath: fullPath, name, groups: matchedGroups });
    } else if (directMatches.length > 0 && !hasSubdirs) {
      collected.push({ sourcePath: fullPath, name, groups: directMatches });
    }

    if (hasSubdirs) {
      const nested = await collectTestEntries(fullPath, matchedGroups);
      for (const item of nested) {
        if (!collected.some((c) => c.sourcePath === item.sourcePath)) {
          collected.push(item);
        }
      }
    }
  }
  return collected;
}

const entries = await collectTestEntries(source);

for (const entry of entries) {
  for (const [group] of entry.groups) {
    if (customTarget) {
      const directory = join(process.cwd(), customTarget, group);
      await mkdir(directory, { recursive: true });
      await cp(entry.sourcePath, join(directory, entry.name), { recursive: true });
    } else {
      if (group === 'smoke') {
        const smokeDir = join(defaultSmokeTarget, group);
        await mkdir(smokeDir, { recursive: true });
        await cp(entry.sourcePath, join(smokeDir, entry.name), { recursive: true });

        const interactionDir = join(defaultInteractionTarget, group);
        await mkdir(interactionDir, { recursive: true });
        await cp(entry.sourcePath, join(interactionDir, entry.name), { recursive: true });
      } else {
        const directory = join(defaultInteractionTarget, group);
        await mkdir(directory, { recursive: true });
        await cp(entry.sourcePath, join(directory, entry.name), { recursive: true });
      }
    }
  }
}

console.log(`Partitioned ${entries.length} Playwright result entries into ${groups.length} puzzle/gesture groups.`);
