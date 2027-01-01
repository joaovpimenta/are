import { tau, type Drawing, type Piece } from '../Workshop';
import { drumRadius, numberedSleeve, toothAngle } from './rotorNumerals';

const housing: Drawing = b => {
  for (const x of [6.2,93.8]) {
    b.block(x,49,-1,6.1,73,31,b.wood,1.54,.85);
    b.block(x,49,.35,3.6,62,2,b.brass,1.49,.7);
  }
  for (const y of [13.8,83]) {
    b.block(50,y,-.62,93,14,32,b.walnut,3.18,1.42);
    b.block(50,y,.42,88.8,11.2,2,b.brass,2,.72);
    b.block(50,y,.86,87,9.6,1,b.paint,1.3,.44);
    for (const x of [9,91]) b.screw(x,y,1.21);
  }
  // The lower lip masks the return of the cylinder beyond the third cell.
  b.block(50,74.6,-.9,85,5.7,19,b.wood,.6,.35);
  b.block(50,72.5,-.46,85,1.1,1.1,b.bronze,.22,.18);
  for (const side of [-1,1]) {
    b.block(50+side*29,83.2,1.08,11,3.4,.43,b.recess,1.43,.32);
    const x = 50+44*side;
    b.slab([[x,43],[x-side*7.42,48],[x,53]],5.4,5.4,b.red);
  }
  for (const x of [22,50,78]) {
    b.block(x,13.85,1.4,8.1,.8,.65,b.brass,.3,.23);
    b.disk(x,13.85,1.92,1.67,.68,b.brass,.29);
  }
  b.block(50,83.2,1.56,43,8.24,1.3,b.brass,1.22,.56);
  b.block(50,83.2,1.83,40.8,6.4,.63,b.ivory,.65,.23);
  b.block(50,51,-31,93,80,14,b.walnut,4,1.8);
};
const drum: Drawing = b => {
  numberedSleeve(b);
  for (const side of [-1,1]) {
    b.rod([10*side,0,0],[12.92*side,0,0],32.35,b.brass,80);
    b.rod([9*side,0,0],[9.37*side,0,0],31.73,b.bronze,64);
  }
  for (let i=0; i<40; i++) {
    const a=i*tau/40;
    for (const side of [-1,1]) {
      const y = 32.45*Math.sin(a), z = 32.45*Math.cos(a);
      b.rod([10.25*side,y,z],[12.65*side,y,z],.52,b.bronze,8);
    }
    if (i%4 === 2) {
      const y=31.65*Math.sin(a), z=31.65*Math.cos(a);
      b.rod([-10,y,z],[10,y,z],.38,b.bronze,8);
    }
  }
};
const shutter: Drawing = b => {
  b.block(0,0,1.3,6,4,2,b.brass,.71,.54);
  b.screw(0,0,1.79,1.55);
};
const span = 84;
const scale = (count: number) => Math.min(1,3/count);

export function rotorPitch(width: number, count: number) {
  return width * count / span * drumRadius * toothAngle * scale(count);
}

export function decoder(values: readonly number[], solved = false): Piece[] {
  const count = values.length;
  return [
    ...values.map((value,i) => ({ draw: drum, x: 50+(i-(count-1)/2)*span/count, y: 47.6,
      z: -28, tilt: value*toothAngle, speed: 0, scale: scale(count) })),
    { draw: shutter, x: solved ? 81 : 77, y: 83.2, z: .37 },
    { draw: shutter, x: solved ? 19 : 23, y: 83.2, z: .37 },
    { draw: housing },
  ];
}
