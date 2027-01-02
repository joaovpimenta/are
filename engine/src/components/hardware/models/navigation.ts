import { enamel, matte, tau, type Drawing, type Piece, type Point, type Workshop } from '../Workshop';
import { flourish } from './fittings';

function drawRose(b: Workshop, cardinalOnly: boolean) {
  b.ring(50,7,-2,5.4,1.8,b.brass,42);
  b.rod([50,7,0],[50,12,0],2.14,b.brass);
  b.disk(50,44,0,36.32,8,b.bronze,1.28,96);
  b.ring(50,44,.27,35.5,1.91,b.brass,96);
  b.ring(50,44,.1,33.9,.88,b.gold,96);
  b.disk(50,44,.33,33.1,.74,b.vellum,.42,96);
  for (let i=0; i<96; i++) {
    const a=i*tau/96;
    b.block(50+31.5*Math.sin(a),44-31.5*Math.cos(a),.58,i%3 ? .21 : .51,i%3 ? 1.26 : 2.34,.37,b.bronze,.04,0,a);
  }
  b.ring(50,44,.65,20,.34,b.bronze);
  b.ring(50,44,.65,12,.31,b.bronze);
  for (let i=0;i<8;i++) {
    const a=i*tau/8;
    const u=Math.sin(a), v=-Math.cos(a);
    const stem: [number,number] = [50+21*u,44+21*v];
    b.slab([[50-v*4,44+u*4],[50,44],stem],.81,.32,b.brass);
    b.slab([[50,44],[50+v*4,44-u*4],stem],.81,.32,b.paint);
    if (!cardinalOnly || i%2 === 0) b.disk(50+25.5*u,44+25.5*v,.76,4.55,.54,b.ivory,.18);
  }
}
const cardinalRose: Drawing = b => drawRose(b,true);
const compassCase: Drawing = b => {
  drawRose(b,false);
  b.block(50,92,0,34,10,3,b.brass,4,.84);
  b.block(50,92,.48,31,8.26,1.12,b.ivory,3.4,.48);
};
const needle: Drawing = b => {
  for (const s of [-1,1]) {
    b.slab([[-3,0],[0,s*21],[3,0]],2,1,s===-1 ? b.red : b.iron);
    b.rod([0,0,2.1],[0,s*19,2.1],.2,s===-1 ? b.gold : b.steel);
  }
  b.disk(0,0,3.1,3.7,2.5,b.brass,.72);
  b.screw(0,0,3.36,1.87);
};
const release: Drawing = b => {
  b.block(50,44,4.22,39,11,1.5,b.brass,3,.76);
  b.block(50,44,4.5,36.7,9.11,.92,b.ivory,2.5,.4);
};
const pointed: Drawing = b => b.disk(0,0,1.68,4.96,.52,b.red,.34);
export function compass(angle: number, prompt: boolean, selected: number, cardinalOnly = false): Piece[] {
  const parts: Piece[] = [{draw:cardinalOnly ? cardinalRose : compassCase},{draw:needle,x:50,y:44,turn:angle*tau/360}];
  if (prompt) parts.push({draw:release});
  if (selected >= 0) {
    const a = selected*tau/8;
    parts.push({draw:pointed,x:50+25.5*Math.sin(a),y:44-25.5*Math.cos(a)});
  }
  return parts;
}

export const sites = [[18,13],[50,13],[82,13],[18,37],[50,37],[82,37],[18,61],[50,61],[82,61]];
export function mapBoard(b: Workshop) {
  b.block(50,50,-1.2,95,95,6,b.walnut,3.4,1.6);
  b.block(50,42,-.52,91,78,1.5,b.brass,2.5,.55);
  b.block(50,42,0,89,76,1.4,b.vellum,1.75,.54);
  for (let i=0; i<14; i++) {
    b.block(9+i*6.3,42,.09,.16,74,.17,matte('#c9a370'),.025,0);
    if (i<12) b.block(50,8+i*6.3,.09,87,.16,.17,matte('#c9a370'),.025,0);
  }
  // Raised town blocks leave alleys between districts and space for the river.
  for (let row=0;row<7;row++) for (let col=0;col<9;col++) {
    const x = 12.4 + 9.3*col + 1.42*Math.sin(row*2);
    const y = 10 + row*10.3 + 1.75*Math.cos(col*2.61);
    if (Math.abs(y - (38+16*Math.sin(x*.087))) < 9) continue;
    const turn = Math.sin(row+col)*.46;
    b.block(x,y,.33,6.72,5.82,.34,matte('#d7b37b'),.81,.16,turn);
    b.block(x,y,.47,4.9,3.52,.23,matte('#e8cb92'),.58,.14,turn);
  }
  const river = matte('#6b998a');
  const point = (x: number): Point => [x,38+16*Math.sin(x*.087),-.32];
  for (let x=7; x<93; x+=2) b.rod(point(x),point(x+2),1.65,river,8);
  for (const x of [29,68]) {
    const [a,y] = point(x);
    b.block(a,y,1.49,3.7,11.4,.7,b.wood,.54,.19,x===29 ? -.73 : .85);
  }
  for (const s of [-1,1]) flourish(b,50-s*41,76,.58,s,-1);
  b.screws(50,42,.78,84,71,.94);
}

function pin(picked: boolean): Drawing {
  return b => {
    b.rod([0,0,0],[0,-1.7,7.32],.6,b.iron);
    b.ball(0,-1.7,7.86,3.33,picked ? b.red : b.brass,20);
    b.disk(0,8,1.86,4.94,1.27,b.bronze,.43);
    b.disk(0,8,2.12,4.35,.75,picked ? b.paint : b.ivory,.36);
  };
}
const neutral = pin(false), marked = pin(true);
export function mapPins(indices: number[], tail: number[] | null): Piece[] {
  const points = indices.map(i => sites[i]).filter(Boolean);
  if (tail && points.length) points.push(tail);
  const thread: Drawing = b => {
    points.slice(1).forEach(([x,y],i) => {
      const [a,c] = points[i];
      b.rod([a,c-1.1,5.46],[x,y-1.1,5.46],.68,enamel('#a5180c'));
    });
  };
  return [{draw:mapBoard}, ...sites.map(([x,y],i) => ({draw:indices.includes(i) ? marked : neutral,x,y})),
    ...(points.length>1 ? [{draw:thread}] : [])];
}

const sight: Drawing = b => {
  b.ring(0,0,2.6,4.43,.71,b.red,32);
  for (const a of [0, Math.PI/2]) b.block(0,0,2.68,13,.58,.45,b.red,.16,.12,a);
};
const sextant: Drawing = b => {
  b.block(50,51,-1,91,92,7,b.walnut,4,1.54);
  b.block(50,42,0,85,68,1.65,b.brass,2.44,.81);
  b.block(50,42,.42,83,66.45,.82,b.paint,2.38,.46);
  b.screws(50,42,.86,78,61,1.24);
  for (let i=-25;i<=25;i++) {
    const a = i*.027;
    const x = 50+49*Math.sin(a), y = 15+49*Math.cos(a);
    b.block(x,y,2.1,1.97,6,1.2,b.brass,.1,0,-a);
    b.block(x,y,2.36,.32,i%5===0 ? 4 : 2,.4,b.recess,.053,0,-a);
  }
  for (const d of [-1,1]) {
    b.rod([50,15,1.2],[50+d*30,53,1.2],1.7,b.brass);
    b.rod([50,33,1.2],[50+d*23,42,1.2],1.23,b.brass);
  }
  b.disk(50,15,3,4.72,3,b.brass,.65);
  b.screw(50,15,3.35,1.81);
  b.rod([16,30,4],[81,30,4],1.8,b.brass);
  b.rod([18,30,4],[43,30,4],3.7,b.black,24);
  for (const x of [19,22,37,41]) b.rod([x-.84,30,4],[x+.84,30,4],3.86,b.brass,24);
  b.block(78,26.5,4.1,8.94,11.2,4,b.brass,1.54,.67);
  b.block(78,26.5,4.74,6.62,8.39,2,b.steel,.66,.38);
  b.block(50,46.5,4,44,9.28,1.85,b.brass,1.36,.55);
  b.block(50,46.5,4.5,41.84,7.62,1.2,b.ivory,1.28,.43);
  b.block(50,68.4,1.1,61,7.42,2.31,b.vellum,1.3,.55);
  b.block(50,76.4,1.1,61,8.85,2.31,b.vellum,1.34,.56);
};
const index: Drawing = b => {
  b.rod([0,0,3],[0,49,3],.91,b.steel);
  b.disk(0,49,4,3.12,2.63,b.brass,.56);
  b.screw(0,49,4.3,1.6);
};
const reading: Drawing = b => b.block(50,10,2.3,75,8.75,2,b.vellum,1.64,.54);

export function survey(virtual: boolean, measured: boolean, x: number, y: number): Piece[] {
  return virtual ? [{draw:mapBoard},{draw:reading},{draw:measured ? marked : sight,x,y}]
    : [{draw:sextant},{draw:index,x:50,y:15,turn:measured ? -.41 : .37,speed:9}];
}
