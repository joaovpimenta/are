import { tau, type Piece, type Workshop } from '../Workshop';

export const drumRadius = 31.6;
export const toothAngle = tau / 10;

// Lining figures drawn on the same 16-unit body. The second and third
// contours are counters, e.g. the two islands of ivory inside the eight.
type Outline = [number, number][];
const six: Outline[] = [
  [[4.6,-8],[4.6,-6.5],[2.2,-6],[.4,-5],[-1.1,-3.5],[-2,-1.5],[-.8,-2.2],[1,-2.5],
    [3,-2.2],[4.6,-1.2],[5.5,.3],[5.9,2.3],[5.6,4.3],[4.7,6],[3,7.4],[1,8],[-1,8],
    [-3.1,7.4],[-4.7,6],[-5.6,4],[-5.9,1.5],[-5.6,-1],[-4.8,-3.5],[-3.1,-5.6],[-1,-7],[1.6,-7.8]],
  [[-2.25,.4],[-1,-.4],[.5,-.4],[1.6,.3],[2.2,1.7],[2.25,4],[1.7,5.5],[.8,6.1],[-.4,6.1],
    [-1.5,5.4],[-2.15,4],[-2.45,2]],
];
const figures: Outline[][] = [
  [ // 0
    [[-1,-8],[1,-8],[3,-7.3],[4.6,-5.8],[5.6,-3.5],[6,0],[5.6,3.5],[4.6,5.8],[3,7.3],[1,8],
      [-1,8],[-3,7.3],[-4.6,5.8],[-5.6,3.5],[-6,0],[-5.6,-3.5],[-4.6,-5.8],[-3,-7.3]],
    [[-.5,-6],[.5,-6],[1.5,-5.2],[2.1,-3.5],[2.35,0],[2.1,3.5],[1.5,5.2],[.5,6],[-.5,6],
      [-1.5,5.2],[-2.1,3.5],[-2.35,0],[-2.1,-3.5],[-1.5,-5.2]],
  ],
  [ // 1
    [[-4.8,-5.5],[.6,-7.8],[2.1,-7.8],[2.1,5.5],[2.5,6],[4.8,6.25],[4.8,7.8],[-4.5,7.8],
      [-4.5,6.25],[-2,6],[-1.6,5.5],[-1.6,-4.5],[-4.45,-3.9]],
  ],
  [ // 2
    [[-5.4,-5.8],[-3.4,-7.2],[-.9,-8],[1.5,-8],[3.6,-7.4],[5,-6],[5.5,-4.3],[5.2,-2.3],
      [4,-.4],[1.9,1.6],[-2.3,4.8],[3.25,4.8],[4.25,2.8],[5.85,2.8],[5.4,7.8],[-5.65,7.8],
      [-5.65,5.65],[-1.9,1.9],[.4,-.9],[1.4,-2.8],[1.5,-4.3],[1,-5.5],[-.1,-6.1],[-1.7,-6.1],
      [-2.4,-5.8],[-3.3,-3.2],[-5.1,-3.2]],
  ],
  [ // 3
    [[-5.2,-6.1],[-3,-7.5],[-1,-8],[1.4,-8],[3.6,-7.4],[5,-6.1],[5.4,-4.5],[5,-3],[4,-1.9],
      [2,-.7],[4,-.1],[5.4,1.2],[5.85,3],[5.5,4.8],[4.1,6.5],[2,7.6],[-.5,8],[-3.1,7.7],
      [-5.4,6.6],[-5.4,3.9],[-3.6,3.9],[-2.4,5.9],[-.5,6.1],[1,5.5],[1.85,4.1],[1.85,2.7],
      [1.1,1.3],[-.6,.7],[-2.6,.7],[-2.6,-1.4],[-.6,-1.6],[1,-2.6],[1.6,-4.1],[1.2,-5.5],
      [.2,-6.1],[-1.4,-6.1],[-2.2,-5.9],[-3.3,-3.9],[-5.2,-3.9]],
  ],
  [ // 4
    [[-6.5,1.5],[.7,-7.8],[3.9,-7.8],[3.9,1.15],[6.4,1.15],[6.4,3.65],[3.9,3.65],
      [3.9,7.8],[.25,7.8],[.25,3.65],[-6.5,3.65]],
    [[-3.8,1.15],[.25,1.15],[.25,-4.2]],
  ],
  [ // 5
    [[-4.3,-7.8],[5.2,-7.8],[4.8,-4.7],[-2.1,-4.7],[-2.4,-1.7],[.3,-2],[2.8,-1.7],
      [4.6,-.6],[5.6,1.1],[5.8,3],[5.3,5],[4,6.6],[2,7.6],[-.4,8],[-3.1,7.7],[-5.4,6.5],
      [-5.4,3.9],[-3.5,3.9],[-2.4,5.9],[-.6,6.1],[.9,5.5],[1.8,4.3],[1.9,2.6],[1.3,1.3],
      [-.1,.6],[-2,.6],[-4.2,1.1],[-5,.4]],
  ],
  six,
  [ // 7
    [[-5.8,-7.8],[5.9,-7.8],[5.9,-5.9],[2.4,.3],[1.1,4.2],[.6,7.8],[-3.7,7.8],[-3.1,5],
      [-2.1,2.6],[-.3,-.5],[2.8,-4.7],[-3,-4.7],[-3.9,-2.5],[-5.8,-2.5]],
  ],
  [ // 8
    [[-1.2,-8],[1.2,-8],[3.3,-7.4],[4.9,-6.1],[5.5,-4.5],[5.3,-3],[4.3,-1.7],[2.6,-.5],
      [4.6,.7],[5.7,2.2],[5.95,3.9],[5.3,5.7],[3.6,7.2],[1.1,8],[-1.1,8],[-3.6,7.2],[-5.3,5.7],
      [-5.95,3.9],[-5.7,2.2],[-4.6,.7],[-2.6,-.5],[-4.3,-1.7],[-5.3,-3],[-5.5,-4.5],[-4.9,-6.1],[-3.3,-7.4]],
    [[-1,-6.1],[1,-6.1],[2,-5.1],[2.1,-3.7],[1.5,-2.4],[.5,-1.5],[-1.3,-2.5],[-2.1,-3.7],[-2,-5.1]],
    [[-.7,.6],[1.4,1.9],[2.3,3.2],[2.3,4.5],[1.5,5.7],[.6,6.1],[-.8,6.1],[-1.9,5.4],[-2.4,4.1],[-2.2,2.6]],
  ],
  six.map(path => path.map(([x,y]) => [-x,-y])), // 9
];

// Cut the sleeve into narrow chords at the vertices of the outlines. Each
// pair of intersections removes ivory, exposing the recessed dark core.
// The die is cut once and reused for every drum, renderer and rotation.
function cut(outlines: Outline[], digit: number) {
  const edges = outlines.flatMap(path => path.map((point, i) => [point, path[(i+1)%path.length]]));
  const unit = .78;
  const half = drumRadius * toothAngle / (2*unit);
  const rows = [...new Set([-half, half, ...edges.map(([[,y]]) => y)])].sort((a,b) => a-b);
  const panels: Piece[] = [];
  for (let i = 1; i < rows.length; i++) {
    // Limit the chord error so the core never breaks through a flat face.
    const count = Math.ceil((rows[i]-rows[i-1])/2.5);
    const step = (rows[i]-rows[i-1])/count;
    for (let j = 0; j < count; j++) {
      const top = rows[i-1]+j*step, bottom = top+step;
      const mid = (top+bottom)/2;
      const cuts = [[-10,-10],[10,10]];
      for (const [[x,y],[u,v]] of edges) {
        if ((y < mid) === (v < mid)) continue;
        const slope = (u-x)/(v-y);
        cuts.push([(x+(top-y)*slope)*unit, (x+(bottom-y)*slope)*unit]);
      }
      cuts.sort(([a,b],[c,d]) => a+b-c-d);
      const angle = step*unit/(2*drumRadius);
      const h = drumRadius*Math.sin(angle);
      const z = drumRadius*Math.cos(angle);
      const tilt = mid*unit/drumRadius - digit*toothAngle;
      panels.push({ tilt, draw: b => {
        for (let k=0; k<cuts.length; k+=2) {
          const [x1,x2] = cuts[k], [x3,x4] = cuts[k+1];
          b.slab([[x1,-h],[x3,-h],[x4,h],[x2,h]],z,.42,b.ivory);
        }
      } });
    }
  }
  return panels;
}

const plates = figures.flatMap(cut);
export function numberedSleeve(b: Workshop) {
  for (const plate of plates) b.fit(plate);
  // Draw front to back so the software renderer only shades the exposed ink.
  b.fit({ swing: Math.PI/2, draw: m => m.lathe(0,0,[[drumRadius-.18,-10],[drumRadius-.18,10]],m.recess,120) });
}
