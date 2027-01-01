import { enamel, tau, type Finish, type Workshop } from '../Workshop';

// These are the silhouettes cut into the station's blueprint. The matrix and
// its impression use one die, including the open centres of the line drawings.
export const registrySymbols = ['△', '◼', '○', '✦', '◇', '⬡'] as const;
const names = ['triângulo', 'quadrado', 'círculo', 'estrela de quatro pontas', 'losango', 'hexágono'];

export function sigilName(symbol: string) {
  return names[registrySymbols.findIndex(mark => mark === symbol)];
}

type Vertex = [number, number];

function outline(b: Workshop, points: Vertex[], z: number, finish: Finish) {
  // Mitres, rather than overlapping round-ended strokes, keep the points sharp.
  const inner = points.map(([x,y]): Vertex => [x*.62,y*.62]);
  points.forEach((point,i) => {
    const j = (i+1) % points.length;
    b.slab([point,points[j],inner[j],inner[i]],z+.44,.56,finish);
  });
}

export function sigil(b: Workshop, symbol: string, z: number, finish: Finish) {
  switch (symbol) {
    case '△':
      outline(b,[[0,-4.85],[4.35,3.15],[-4.35,3.15]],z,finish);
      break;
    case '◼':
      b.block(0,0,z+.5,6.55,6.55,.64,finish,.39,.26);
      break;
    case '○':
      b.lathe(0,0,[[4.12,z-.1],[4.12,z+.22],[3.89,z+.47],[2.98,z+.47],
        [2.73,z+.22],[2.73,z-.1]],finish,32,false);
      break;
    case '✦':
      for (const x of [-1,1]) for (const y of [-1,1]) {
        b.slab([[0,0],[4.91*x,0],[1.52*x,1.52*y],[0,4.91*y]],z+.49,.62,finish);
      }
      break;
    case '◇':
      outline(b,[[0,-5.08],[4.87,0],[0,5.08],[-4.87,0]],z,finish);
      break;
    case '⬡':
      outline(b,Array.from({ length: 6 },(_,i) => [4.6*Math.sin(i*tau/6),4.6*Math.cos(i*tau/6)]),z,finish);
      break;
  }
}

const lac = enamel('#9c1b20');
const edge = enamel('#681319');
const ridge = enamel('#c63529');

export function waxSeal(b: Workshop, symbol: string, seed: number) {
  // A few asymmetrical pools under the turned-up lip, with a stray bead at
  // the pour. Keep each pour deterministic across re-renders and themes.
  const phase = 2.39*seed;
  b.disk(0,0,1.46,7.24,.68,edge,.36,36);
  for (let i=0; i<6; i++) {
    const angle = phase + i*tau/6 + .31*Math.sin(seed+7*i);
    const r = 3.2 + .78*Math.cos(phase+4*i);
    const d = 7.78-r + .71*Math.sin(phase+5*i);
    // Keep the pools below the stamped face, including their rounded crowns.
    const h = 1.46 + .13*Math.cos(i*4.3+phase);
    b.lathe(d*Math.cos(angle),d*Math.sin(angle),[[r-.21,.86],[r,1.19],[r-.16,h-.22],[r-.64,h],
      [r-1.3,h+.06]],lac,18);
  }
  if (seed%2 === 0) {
    const drip = phase + .68;
    b.disk(8.64*Math.cos(drip),8.64*Math.sin(drip),1.38,.51,.55,lac,.29,12);
  }
  b.lathe(0,0,[[7.07,1.18],[7.23,1.68],[7.06,2.08],[6.63,2.43],[6.32,2.49],
    [5.98,2.34],[5.79,1.8],[5.56,1.69]],lac,40,false);
  b.disk(0,0,1.73,5.87,.84,edge,.16,40);
  b.ring(0,0,1.82,5.33,.39,ridge,36);
  sigil(b,symbol,1.73,ridge);
}
