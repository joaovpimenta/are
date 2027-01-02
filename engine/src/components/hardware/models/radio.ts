import { cloth, enamel, matte, resin, tau, type Drawing, type Piece, type Workshop } from '../Workshop';
import { stationX, tuningScale } from './radioScale';

// Bendix 526 tabletop receiver (Retro Radio Farm, Bendix526_01 and _05).
// Keep its rolled brow, upright ribs and amber resin, with one larger grip.
const bakelite = resin('#492622');
const edge = resin('#351a19');
const amber = resin('#a65a31');
const honey = resin('#ce8342');
const cord = cloth('#ae8150');
const dialFace = matte('#24171a');
const scalePose = { y: 30.5, z: 1.85, tilt: -.185 };
export const radioKnob = { x: 74, y: 66.4, sweep: 5 * Math.PI / 3 };

// The mould opens vertically, so the corners curve around into the sides.
const shell: Drawing = b => {
  for (const x of [15,84]) b.block(x,93.3,1,14,3,21,b.black,1.25,.48);
  b.block(49.4,55,-5.5,91.2,74,27,edge,9,1.12);
  b.fit({ tilt: -Math.PI/2, draw: m => {
    m.block(49.5,-16.5,-17.5,91.5,30,24.5,bakelite,8.8,2.5);
    m.block(49.5,-11.8,-40.2,94,38,51.6,bakelite,9.2,2.1);
    m.block(49.5,-11.8,-90.6,93.6,37.8,2.2,edge,9.2,.46);
  }});
  // The cowl arches into the two polished end cheeks of the tuning window.
  b.block(49.5,18.79,-1.38,80.72,7.1,28,edge,3.4,1.5);
  b.rod([9.1,19.2,-1.64],[89.9,19.2,-1.64],3.16,bakelite,32);
  b.rod([8.2,22.03,.33],[90.8,22.03,.33],.4,b.brass);
  for (const x of [6.94,92.06]) {
    b.ball(x<50 ? 9.1 : 89.9,19.2,-1.64,3.16,bakelite);
    b.block(x,30.6,1.05,6.7,22.66,12,bakelite,3.3,1.24);
    b.rod([x,23.1,0],[x,40.4,0],3.48,bakelite,32);
    b.ball(x,23.1,0,3.48,bakelite,32);
  }
  b.rod([9.75,40.27,4.1],[89.25,40.27,4.1],.46,b.brass);
  b.rod([10.4,87.75,7.15],[88.6,87.75,7.15],.36,b.brass);
  b.rod([10.4,89.21,7.14],[88.6,89.21,7.14],.43,edge);
};

function speaker(b: Workshop) {
  // An actual recessed textile screen behind the openings. The folded
  // section of each rib returns over the top lip of the lower casting.
  b.block(31.4,63.28,7.32,43.8,43,1.2,b.recess,1.22,.26);
  b.block(31.4,63.35,7.41,42.8,41.42,.57,cord,.38,.12);
  b.disk(31.4,63.4,7.46,19.76,.22,cloth('#775331'),.1,48);
  for (let i = 0; i < 10; i++) {
    const x = 12.24 + i*4.31;
    b.fit({ swing: Math.PI/2, x, draw: m => {
      m.block(-5.9,62.94,.9,8.38,44.36,1.8,bakelite,4.18,.36);
    }});
    b.rod([x,45.1,9.73],[x,81,9.73],.92,bakelite);
  }
}

function escutcheon(b: Workshop) {
  const { x, y, sweep } = radioKnob;
  b.lathe(x,y,[[18.24,7.2],[17.55,7.83],[17.15,8.32],[16.1,8.53]],edge,72);
  b.disk(x,y,8.67,16.48,.8,dialFace,.24,72);
  b.ring(x,y,8.65,16.3,.55,b.brass,72);
  for (let i = 0; i <= 30; i++) {
    const angle = (i/30 - .5)*sweep;
    const major = i%5===0;
    const radius = major ? 14.58 : 15.04;
    b.block(x+radius*Math.sin(angle),y-radius*Math.cos(angle),8.8,
      major ? .54 : .27,major ? 2.26 : 1.32,.22,b.vellum,.06,0,angle);
  }
}

const grip: Drawing = b => {
  b.lathe(0,0,[[12.88,8.65],[13.1,9.12],[13.1,9.8],[12.63,10.24],[11.42,10.34]],edge,64);
  b.lathe(0,0,[[11.65,10],[11.58,11.32],[10.92,15.8],[10.27,16.55],[9.54,16.86]],amber,64,false);
  for (let i = 0; i < 32; i++) {
    const a = i*tau/32, u = Math.cos(a), v = Math.sin(a);
    b.rod([11.53*u,11.53*v,10.75],[10.88*u,10.88*v,15.9],.73,amber,10);
  }
  // Deep turned lip and a gently convex centre, cast in the same resin.
  b.lathe(0,0,[[10.8,15.8],[10.64,16.55],[10.02,17.04],[9.36,17.18],[8.8,16.81],[8.52,16.24]],honey,64,false);
  b.lathe(0,0,[[8.52,16.24],[8.21,16.11],[6.58,16.11],[6.07,16.39],[5.63,17.54],
    [4.72,18.37],[3.26,18.9],[1.75,19.16],[0,19.25]],amber,64,false);
  b.ring(0,0,16.36,6.42,.47,b.brass);
  b.block(0,-10.28,17.42,1.36,4.87,3.15,b.ivory,.46,.23);
};

const needle: Drawing = b => {
  const red = enamel('#c52214');
  b.block(0,4.78,.81,.71,6.25,.61,red,.16,.08);
  b.slab([[-1.46,2.78],[0,.05],[1.46,2.78]],.96,.56,red);
  b.block(0,8.24,1.15,3.74,1.75,1.26,b.brass,.42,.24);
};

export function makeRadio(min: number, max: number) {
  const cabinet: Drawing = b => {
    shell(b);
    b.fit({ ...scalePose, draw: m => tuningScale(m,min,max) });
    speaker(b);
    escutcheon(b);
  };
  return (fraction = 41/99): Piece[] => [
    { draw: cabinet },
    { draw: needle, ...scalePose, x: stationX(fraction), speed: 40 },
    { draw: grip, x: radioKnob.x, y: radioKnob.y, turn: (fraction - .5)*radioKnob.sweep, speed: 40 },
  ];
}
export const radio = makeRadio(0,99);
