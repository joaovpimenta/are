import { describe, expect, it } from 'vitest';
import { forge } from '@are/engine/components/hardware/Models';
import { amberTheme, defaultTheme } from '@are/engine/theme';
import { LAB_ENTRIES } from '../model';
import { LOCK_PRESETS } from '../routes/lockPresets';
import { benches, exhibit } from './exhibits';
import { fold, interior, positions } from './scenery';

describe('The instrument room', () => {
  it('folds each insert onto the leaf before the next one rises, in both directions', () => {
    for (let degrees=-360;degrees<=360;degrees++) {
      const sides=benches.map((_,i)=>fold((degrees+90*i)*Math.PI/180));
      expect(sides.filter(side=>!side.hidden).length).toBeLessThanOrEqual(1);
      for (const side of sides) {
        expect(side.height).toBeGreaterThanOrEqual(0);
        expect(Math.hypot(side.height,side.forward)).toBeCloseTo(1);
      }
    }
    expect(fold(0)).toMatchObject({height:1,depth:1,forward:0});
  });

  it('has one position per demonstration and keeps distinct names in the index', () => {
    const items = benches.flatMap(bench => bench.objects.map(exhibit));
    expect(items).toHaveLength(24);
    expect(benches[1].objects).toHaveLength(5);
    expect(items.map(item => item.id)).not.toContain('direction');
    expect(new Set(items.map(item => item.name)).size).toBe(items.length);
    expect(items.flatMap(({entry}) => entry ? [entry.id] : []).sort())
      .toEqual(LAB_ENTRIES.filter(entry => entry.id !== 'locks').map(entry => entry.id).sort());
    expect(items.flatMap(({lock}) => lock ? [lock.definition.id] : []).sort())
      .toEqual(LOCK_PRESETS.map(preset => preset.definition.id).sort());
  });

  benches.forEach(({title,objects},side) => {
    it('builds a nonempty model at every target in ' + title, () => {
      const [, ...pieces] = interior(side);
      expect(pieces).toHaveLength(objects.length);
      expect(positions[side]).toHaveLength(objects.length);
      for (const [index,part] of pieces.entries()) {
        const fixture = positions[side][index];
        expect([part.x,part.y,part.z]).toEqual([fixture.x,-fixture.h,fixture.z]);
        const mesh = forge(part.draw,side%2 ? amberTheme : defaultTheme,true);
        mesh.computeBoundingBox();
        const {min,max} = mesh.boundingBox!;
        expect([max.x-min.x,max.y-min.y,max.z-min.z].every(n=>Number.isFinite(n) && n>0), objects[index]).toBe(true);
        expect(mesh.index!.count % 3).toBe(0);
        mesh.dispose();
      }
    });
  });
});
