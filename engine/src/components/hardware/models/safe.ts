import { cloth, enamel, metal, tau, type Drawing, type Piece } from '../Workshop';
import { flourish, key, letter } from './fittings';

const casework: Drawing = b => {
  b.block(49,50,-7,92,95,13,b.iron,3,1.5);
  b.block(49,50,-6,87,90,1.4,b.bronze,1.7,.8);
  b.block(49,50,-5.7,84,87,1,cloth('#482518'),1.3,.5);
  for (const side of [-1,1]) {
    b.block(49+side*43.5,50,-1,3.4,91,7,b.paint,.5,.42);
    b.block(49,50+side*45,-1,90,3.4,7,b.paint,.5,.42);
  }
  for (const y of [21,78]) {
    b.rod([94.1,y-10,0],[94.1,y+10,0],2.93,b.bronze,24);
    for (const d of [-9,0,9]) b.rod([94.1,y+d-1,0],[94.1,y+d+1,0],3.22,b.brass,24);
  }
};

const door: Drawing = b => {
  b.block(0,0,0,90,93,4,b.paint,3,1);
  b.block(0,0,.3,87,90,1,b.brass,2.6,.28);
  b.block(0,0,.65,85.9,88.9,.69,b.paint,2.23,.42);
  for (const s of [-1,1]) {
    for (const t of [-1,1]) flourish(b,-39.4*s,-40*t,.92,s,t);
    b.block(41,28*s,1.4,7.8,12,1.6,b.bronze,1.2,.55);
    for (const n of [-1,1]) b.screw(39.8,28*s+n*3.4,1.64,.98);
  }
  b.screws(0,0,1.1,80,81,1.12);
  b.disk(0,0,1.4,39.2,2,b.recess,.48,100);
  b.ring(0,0,2.1,37.9,2.1,b.brass,108);
  b.ring(0,0,2.25,36.55,.71,b.bronze,100);
  b.disk(0,0,2.01,36.5,1.3,metal('#dcac60'),.44,108);
  for (let i=0; i<50; i++) {
    const a = i*tau/50;
    b.block(33.6*Math.sin(a),-33.6*Math.cos(a),2.13,i%5 ? .33 : .64,i%5 ? 1.5 : 2.5,.2,b.recess,.065,0,a);
  }
  b.disk(0,0,2.35,21.9,.51,b.bronze,.28,84);
  for (let i=0; i<64; i++) {
    const a = i*tau/64;
    b.block(20.58*Math.sin(a),-20.58*Math.cos(a),3.17,1.32,2.4,.92,b.black,.26,.24,a);
  }
  b.ring(0,0,3.1,19.42,.76,b.brass,96);
  // Three mechanical tumblers, high contrast even after the first digit.
  b.block(0,41.2,2,31,9,1.7,b.brass,1.38,.68);
  for (const x of [-9,0,9]) {
    b.block(x,41.2,2.22,8.14,7.73,.58,b.recess,.65,.2);
    b.block(x,41.2,2.48,6.93,6.96,.51,b.ivory,.4,.29);
  }
};

const handle: Drawing = b => {
  b.lathe(0,0,[[19,2.4],[18.85,3.8],[18.4,4.75],[17,5.64],[12.8,6.42],[6,6.67]],b.black,88);
  b.ring(0,0,5.28,17.3,.38,b.iron,80);
  b.block(0,.3,8.09,10.64,35.5,3.5,b.brass,5.3,.75);
  b.block(0,.3,9.6,9.4,34.6,2.22,b.black,4.7,1.33);
  b.slab([[-4.5,-13.4],[0,-20.4],[4.5,-13.4]],10.1,2.54,b.gold);
  b.slab([[-3.6,-13.84],[0,-19.4],[3.6,-13.84]],10.31,1.19,enamel('#bb210e'));
  b.screw(0,0,9.91,2.14);
};
const mark: Drawing = b => {
  b.disk(0,-28.16,2.24,5.15,.28,b.gold,.11);
  b.disk(0,-28.16,2.35,4.86,.2,b.red,.15);
};
const hinge: Drawing = b => {
  b.rod([0,-38,0],[0,38,0],1.12,b.iron);
};

const pivot: Drawing = () => {};
export function safe(angle: number, open = false): Piece[] {
  const parts: Piece[] = [
    { draw: casework },
    { draw: letter, x: 47, y: 49, z: -4.15, turn: -.14 },
    { draw: key, x: 41, y: 48, z: -1.6, turn: -.74, scale: .92 },
    { draw: hinge, x: 94, y: 50, z: 1.83, swing: open ? 1.45 : 0, speed: 5.9,
      children: [{ draw: door, x: -45 }, { draw: mark, x: -45, turn: angle, speed: 0 },
        { draw: handle, x: -45, turn: angle }] },
  ];
  // As the near corner swings towards the viewer the door projects lower.
  // Keep both the hinges and the bottom of the open door inside the frame.
  return [{ draw:pivot, x:50, y:open ? 44.4 : 50, scale:open ? .855 : 1, speed:6.6,
    children:parts.map(part=>({...part,x:(part.x??0)-50,y:(part.y??0)-50})) }];
}
