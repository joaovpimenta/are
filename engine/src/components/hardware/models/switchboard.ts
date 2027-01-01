import { enamel, metal, type Drawing, type Piece } from '../Workshop';

const copper = metal('#d07842');
const line = enamel('#75251b');
const distributor: Drawing = b => {
  b.block(50,50,-.9,94,90,8,b.walnut,4,1.8);
  b.block(50,50,-.38,91,87,1.34,b.brass,3,1);
  b.block(50,50,.16,89.4,85.35,1.34,b.black,2,.64);
  b.screws(50,50,.62,84,79,1.13);
  for (const y of [14,76]) {
    b.block(50,y,.91,80,3.2,1.4,copper,1,.36);
    for (const x of [11.5,88.5]) b.screw(x,y,1.16,.85);
  }
};
const contacts: Drawing = b => {
  // Each knife bridges a pair of spring jaws on porcelain insulators.
  for (const x of [-4,4]) {
    b.rod([x,-34,1],[x,-14,1],1.04,copper);
    b.rod([x,0,1],[x,28,1],.97,copper);
    for (const y of [-34,28]) b.screw(x,y,1.56,1.12);
  }
  for (const y of [-16,0]) {
    b.block(0,y,2.14,16,10,1.9,b.ivory,2,.64);
    b.block(0,y,2.82,13.5,8,.83,b.ivory,1.5,.44);
    b.block(0,y,3.3,11.7,4,.58,b.brass,1,.26);
    for (const x of [-4,4]) {
      for (const s of [-1,1]) b.block(x+s*1.27,y,7,1.08,5.42,4,copper,.33,.25);
      b.screw(x,y+3,2.94,.78,b.iron);
    }
  }
  b.rod([-7.14,0,5.37],[7.14,0,5.37],1.4,b.steel,18);
  for (const x of [-6.57,6.57]) b.rod([x-.7,0,5.37],[x+.7,0,5.37],2.12,b.brass,8);
  b.block(0,36,1.2,15,8.5,1.4,b.brass,1.1,.46);
  b.block(0,36,1.45,12.96,6.96,.5,b.ivory,.77,.25);
};

const blade: Drawing = b => {
  for (const x of [-4,4]) {
    b.block(x,-12,1.46,1.54,25,2.92,copper,.41,.32);
    b.rod([x,-19,0],[x,-23,0],1.49,b.brass);
  }
  b.rod([-8.54,-23,0],[8.54,-23,0],2.3,b.iron,16);
  b.rod([-7.7,-23,0],[7.7,-23,0],3.83,line,24);
  for (const x of [-7.2,7.2]) b.rod([x-.6,-23,0],[x+.6,-23,0],3.99,b.brass,24);
  for (let x=-5; x<=5; x+=2) b.rod([x-.22,-23,0],[x+.22,-23,0],3.91,b.walnut,20);
};

export const throwAngle = 2.89;
export function position(i: number, n: number) { return 50 + (i - (n-1)/2)*80/n; }

export function power(angles: readonly number[], dragging = -1): Piece[] {
  return [{ draw: distributor }, ...angles.flatMap((tilt,i) => {
    const x = position(i,angles.length);
    return [{ draw: contacts, x, y: 48 },
      { draw: blade, x, y: 48, z: 5.37, tilt, speed: i === dragging ? 0 : 16 }];
  })];
}

const patchboard: Drawing = b => {
  b.block(50,50,-.4,94,89,8,b.walnut,4,1.55);
  b.block(50,50,0,89,84,1,b.brass,2,.6);
  b.block(50,50,.48,87.6,82.6,1,b.paint,1.68,.46);
  b.screws(50,50,.92,82,77,1.21);
  for (const y of [41,42.4]) b.block(50,y,.74,80,.37,.42,b.brass,.14,.05);
  for (const y of [46,69]) b.block(50,y,1.3,85,3.2,1,b.walnut,.54,.27);
};
const ports: Drawing = b => {
  b.block(0,18,1.12,18,8.1,1.25,b.brass,1.16,.54);
  b.block(0,18,1.32,16.7,6.6,.5,b.ivory,.79,.31);
  for (const y of [31,56]) {
    b.disk(0,y,1.3,7.24,1.2,b.recess,.22);
    b.disk(0,y,2.1,6.72,1.8,y===31 ? b.brass : b.iron,.55);
    b.disk(0,y,2.32,5.6,.73,b.black,.52);
    b.ring(0,y,2.81,4.27,1.3,y===31 ? b.gold : b.steel,32);
    b.disk(0,y,2.93,3.72,.86,b.recess,.2);
  }
  b.disk(0,81,1.61,3.94,1.86,b.brass,.5);
  b.disk(0,81,2,3.1,.9,b.black,.36);
};
const jack: Drawing = b => {
  b.disk(0,0,6.4,3.64,6,b.iron,.44);
  b.disk(0,0,7.61,4.83,2.2,b.brass,.66);
  b.lathe(0,0,[[4.2,7.45],[4.2,10.2],[3.7,11.1]],b.black);
  b.disk(0,0,11.3,2.71,.46,b.brass,.29);
  b.rod([0,3,8.5],[0,9,8.5],2.1,b.black);
  for (let y=5;y<=8;y+=1.45) b.rod([0,y,8.5],[0,y+.62,8.5],2.31,b.brass);
};
const loom = [line, enamel('#b37f26'), enamel('#246654'), enamel('#50273c')];
function wire(y: number, i: number): Drawing {
  const color = loom[i%loom.length];
  return b => {
    b.curve([0,81,2],[0,93,15],[5,82,15],1.4,color,15);
    b.curve([5,82,15],[11,y+21,13],[0,y+8.3,8.55],1.4,color,18);
  };
}
export function exchange(ends: readonly number[]): Piece[] {
  return [{ draw: patchboard }, ...ends.flatMap((y,i) => {
    const x = position(i,ends.length);
    return [{ draw: ports, x }, { draw: jack, x, y, speed: 0 }, { draw: wire(y,i), x }];
  })];
}
