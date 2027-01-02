import { type Drawing, type Piece } from '../Workshop';
import { inscribe } from './inscriptions';
import { inclination } from '../software';

// The room, both live instruments and their inscriptions share this die layout.
export const adderKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0'].map((label, i) => ({
  label, x: 18 + i % 3 * 22, y: 36.1 + Math.floor(i / 3) * 16.8,
}));
export const keyFace = 5.32;
export const paperFeed = 2.1;

const frame: Drawing = b => {
  b.block(40,59,-1,76,78,13,b.black,6,1.86);
  b.block(40,59,-.28,73,74.6,2,b.brass,4.85,.64);
  b.block(40,59,.1,71.6,73.3,1.58,b.paint,4.4,.56);
  b.screws(40,60.6,.63,65,64.5,1.03);
  for (const x of [29,51]) b.block(x,53.2,.43,.45,49,.46,b.brass,.21,.11);
  for (const y of [44.5,61.3,78.1]) b.block(40,y,.54,62,.48,.49,b.brass,.2,.12);
  for (const { x, y } of adderKeys) {
    b.disk(x,y,.86,7.87,.89,b.recess,.22);
    b.ring(x,y,.85,7.6,.61,b.bronze,32);
  }
  for (const y of [84,87,90]) {
    b.block(62,y,.55,14,1.65,.71,b.brass,.8,.18);
    b.block(62,y-.15,.6,13.6,1.24,.54,b.recess,.6,.16);
  }

  // Platen, bearing blocks, paper guide and knurled feed wheels.
  b.block(40,19,1.2,73,15,10,b.black,4,1.83);
  b.rod([4,17.8,1.82],[76,17.8,1.82],4,b.black,32);
  for (const x of [9.5,70.5]) {
    b.block(x,19.5,4,7,14,5,b.paint,1.8,.68);
    b.rod([x-2.62,17.8,3.76],[x+2.62,17.8,3.76],3.87,b.brass,28);
    for (const dx of [-2,2]) b.rod([x+dx-.22,17.8,3.76],[x+dx+.22,17.8,3.76],4.02,b.gold,24);
    b.screw(x,23.4,4.3,1.22);
  }
  for (const x of [15,65]) b.rod([x-1,17.8,1.82],[x+1,17.8,1.82],4.36,b.brass,24);
  b.block(40,25.5,6.48,51,2.43,1.2,b.black,.46,.22);
  b.rod([14,24.3,6.21],[66,24.3,6.21],.94,b.gold);

  // The OK inscription is on the fixed end stop of the lever, not a key.
  b.block(85,60,-2.3,24.6,70,9,b.black,4.2,1.46);
  b.block(87,60,-1.38,18.2,67,2.2,b.brass,3.7,.91);
  b.block(87,60,-.92,16.6,65.4,1.7,b.paint,3.2,.68);
  b.block(87,56,-.42,6.8,48,.86,b.bronze,3.4,.53);
  b.block(87,56,-.08,5.2,46,1.18,b.recess,2.6,.27);
  for (const x of [81.5,92.5]) {
    b.screw(x,31,-.55,.92);
    for (const y of [66,70]) {
      for (const side of [-1,1]) b.rod([x+side*1.62,y,.05],[x,y+1.85,.05],.46,b.gold);
    }
  }
  b.block(87,86.9,.16,14.4,8.4,1.36,b.brass,1.7,.54);
  b.block(87,86.9,.47,12.9,6.96,.62,b.black,1.25,.23);
  b.rod([75,55.4,1.4],[87,55.4,1.4],1.96,b.iron,20);
  b.rod([74.6,55.4,1.4],[78.6,55.4,1.4],3.2,b.brass,24);
  for (const x of [75,78]) b.rod([x-.4,55.4,1.4],[x+.4,55.4,1.4],3.43,b.gold,24);
  b.disk(87,55.4,2.14,5.46,3.25,b.brass,.66);
  b.disk(87,55.4,2.53,4.15,1.54,b.bronze,.58);
};

const handle: Drawing = b => {
  b.rod([0,0,0],[0,-20.5,0],1.65,b.brass,18);
  for (const y of [-4,-15]) b.rod([0,y-.66,0],[0,y+.66,0],2.05,b.gold,20);
  b.ball(0,0,0,3.36,b.brass);
  b.screw(0,0,3.25,1.84,b.steel);
  b.rod([-9.9,-20.5,0],[10,-20.5,0],3.44,b.brass,28);
  b.rod([-7.4,-20.5,0],[7.4,-20.5,0],4.45,b.wood,32);
  for (const side of [-1,1]) {
    const x = side * 8.1;
    b.rod([x-1.14,-20.5,0],[x+1.14,-20.5,0],4.79,b.brass,32);
    b.rod([x-.38,-20.5,0],[x+.38,-20.5,0],4.95,b.gold,32);
    for (const u of [5.4,6.4]) b.rod([side*u-.21,-20.5,0],[side*u+.21,-20.5,0],4.53,b.walnut,24);
  }
};

const roll: Drawing = b => {
  b.block(40,14.65,6.2,47,23.5,1.54,b.vellum,.5,.26);
  for (const x of [18.9,61.1]) b.block(x,14.85,6.34,.21,22.1,.23,b.red,.02,0);
  b.block(40,10.2,6.32,39,.18,.31,b.bronze,.04,0);
};

function button(label: string): Drawing {
  const clear = label === 'C';
  return b => {
    b.disk(0,0,3.1,3.9,4,b.steel,.42);
    b.lathe(0,0,[[5.93,2.02],[7.1,3.38],[7.1,4.42],[6.64,5.1]],b.brass,40);
    b.disk(0,0,keyFace,6.17,1,clear ? b.red : b.ivory,.29,40);
    b.ring(0,0,5.3,6.36,.53,b.gold,40);
    // The room has no DOM over the caps. Punch the same labels into the
    // small model so the machine can be recognised before opening it.
    if (b.miniature) inscribe(b, label, [0, 0, keyFace + .07], 6.55, 7, 1.35, clear ? b.ivory : b.recess);
  };
}
const caps = adderKeys.map(key => button(key.label));

export function adder(pressed = -1, accepted = false, pull?: number): Piece[] {
  // Invert the projected arc so the grip follows a finger at constant speed.
  const travel = pull ?? (pressed === adderKeys.length ? 1 : 0);
  const tilt = Math.acos((1 - 2 * travel) * Math.cos(.43)) - inclination;
  return [
    { draw: frame },
    { draw: roll, y: accepted ? -paperFeed : 0 },
    { draw: handle, x: 87, y: 55.4, z: 3.2, tilt, speed: pull === undefined ? 26 : 0 },
    ...adderKeys.map(({ x, y }, i) => ({
      draw: caps[i], x, y, z: i === pressed ? -2.72 : 0, speed: 52,
    })),
  ];
}
