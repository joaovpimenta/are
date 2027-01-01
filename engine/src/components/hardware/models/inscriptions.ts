import type { Finish, Point, Workshop } from '../Workshop';

// Narrow, chamfered figures for small inscriptions on metal and enamel.
// Strokes are part of the face mesh, including on the shelf and without WebGL.
type StrokePoint = [number, number];
const figures: Record<string, StrokePoint[][]> = {
  '0': [[[1,0],[3,0],[4,1],[4,7],[3,8],[1,8],[0,7],[0,1],[1,0]]],
  '1': [[[.3,1.7],[2.5,0],[2.5,8]],[[.5,8],[4,8]]],
  '2': [[[0,1.8],[0,1],[1,0],[3,0],[4,1],[4,2.8],[0,7],[0,8],[4,8]]],
  '3': [[[0,0],[4,0],[4,1],[1.5,3.7],[3,3.7],[4,4.7],[4,7],[3,8],[1,8],[0,7],[0,6.4]]],
  '4': [[[3,8],[3,0],[0,4.7],[0,5.6],[4.5,5.6]]],
  '5': [[[4,0],[0,0],[0,3.7],[3,3.7],[4,4.7],[4,7],[3,8],[1,8],[0,7],[0,6.5]]],
  '6': [[[4,1.4],[4,1],[3,0],[1,0],[0,1],[0,7],[1,8],[3,8],[4,7],[4,4.8],[3,3.8],[0,3.8]]],
  '7': [[[0,1.5],[0,0],[4,0],[4,1],[1.2,8]]],
  '8': [[[1,4],[0,3],[0,1],[1,0],[3,0],[4,1],[4,3],[3,4],[1,4],[0,5],[0,7],[1,8],[3,8],[4,7],[4,5],[3,4]]],
  '9': [[[0,6.6],[0,7],[1,8],[3,8],[4,7],[4,1],[3,0],[1,0],[0,1],[0,3.2],[1,4.2],[4,4.2]]],
  'C': [[[4,1.7],[4,1],[3,0],[1,0],[0,1],[0,7],[1,8],[3,8],[4,7],[4,6.3]]],
  '.': [[[2,7.4],[2,8]]],
  '-': [[[0,4],[4,4]]],
};

export function inscribe(b: Workshop, text: string, center: Point, height: number, pitch: number, line: number, finish: Finish) {
  const [x, y, z] = center;
  for (let i = 0; i < text.length; i++) {
    const start = x + pitch * (i - (text.length - 1) / 2);
    for (const stroke of figures[text[i]] ?? []) {
      for (let j = 1; j < stroke.length; j++) {
        const [u, v] = stroke[j - 1], [a, c] = stroke[j];
        const dx = (a - u) * pitch / 6.5, dy = (c - v) * height / 8;
        b.block(start + (u + a - 4) * pitch / 13, y + (v + c - 8) * height / 16, z,
          Math.hypot(dx, dy) + line * .73, line, .09, finish, .06, 0, Math.atan2(dy, dx));
      }
    }
  }
}
