import { describe, expect, it } from 'vitest';
import { crossings, initialCords, movePlug, pinnedBy, socketAt, sockets } from '../../../mechanisms/cords';
import { amberTheme, defaultTheme, type AreTheme } from '../../../theme';
import { renderSoftware } from '../software';
import type { Piece } from '../Workshop';
import { cordBoard } from './cordBoard';
import { layCords } from './cordSpans';

it('keeps crossings tappable on the full board and where the 7–9 lead passes near socket 8', () => {
  // The 15.2% jack controls sit just below the socket centres in the projected view.
  const jacks = sockets.map(n => {
    const { x, y } = socketAt(n);
    return { x, y: y + .86 };
  });
  for (const ends of [initialCords, [2, 8, 5, 6, 1, 11, 3, 4, 7, 9]]) {
    const targets = layCords(ends).crossings;
    expect(targets).toHaveLength(crossings(ends));
    for (const p of targets) for (const q of [...jacks, ...targets]) {
      if (p !== q) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(7.6);
    }
  }
});

function project(parts: Piece[], theme: AreTheme) {
  const width = 320;
  const data = new Uint8ClampedArray(width * width * 4);
  const context = { createImageData: () => ({ data }), putImageData() {} };
  const canvas = { dataset: {}, getContext: () => context } as unknown as HTMLCanvasElement;
  renderSoftware(canvas, parts, theme, width);
  return data;
}

describe('Cord board projection with ivory at 6–7', () => {
  it.each([['default', defaultTheme], ['amber', amberTheme]] as const)(
    'shows violet above the cords it pins in the %s theme', (_, theme) => {
      const ends = movePlug(movePlug(initialCords, 10, 6), 3, 7);
      expect(ends.slice(-2)).toEqual([6, 7]);
      const parts = cordBoard(ends);
      const board = project(parts, theme);
      // After the case and ticket, each cord contributes a span and its two plugs.
      const cordAt = (socket: number) => Math.floor(ends.indexOf(socket) / 2);
      const span = (index: number) => project([parts[2 + 3 * index]], theme);
      const violet = cordAt(11);
      const upper = span(violet);
      for (const from of [9, 2]) {
        expect(pinnedBy(ends, from)).toBe(violet);
        const lower = span(cordAt(from));
        // Intersect the projected silhouettes so the test follows the camera and arches.
        let overlap = 0, visible = 0;
        for (let i = 0; i < board.length; i += 4) {
          if (!upper[i + 3] || !lower[i + 3]) continue;
          overlap++;
          const [r, g, b] = board.subarray(i, i + 3);
          if (b > r && r > g) visible++;
        }
        expect(overlap).toBeGreaterThan(0);
        expect.soft(visible / overlap, `violet over the cord from ${from}`).toBeGreaterThan(.9);
      }
    },
  );
});
