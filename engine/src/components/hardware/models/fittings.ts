import { enamel, matte, tau, type Drawing, type Piece, type Workshop } from '../Workshop';

export function flourish(b: Workshop, x: number, y: number, z: number, sx: number, sy: number) {
  for (const mirror of [false,true]) {
    for (let j=0; j<3; j++) {
      const a = j * 2;
      const u = (mirror ? 4 : 12) - a, v = (mirror ? 12 : 4) - a;
      b.curve([x,y,z],[x + sx*(mirror ? 1 : u),y + sy*(mirror ? v : 1),z],
        [x+u*sx,y+v*sy,z],.21,b.brass,7);
      if (j===0) b.ball(x+u*sx,y+v*sy,z,.61,b.brass,8);
    }
  }
  b.slab([[x,y],[x+6*sx,y+4*sy],[x+8*sx,y+8*sy],[x+4*sx,y+6*sy]],z+.24,.31,b.brass);
}

export const key: Drawing = b => {
  b.ring(0,-19,1,6.1,2.6,b.brass,40);
  for (const side of [-1,1]) b.ring(3*side,-14,1,2.7,1.55,b.brass,20);
  b.rod([0,-12,1],[0,23,1],1.65,b.brass,20);
  for (const y of [-11,-8,13,21]) b.rod([0,y-1,1],[0,y+1,1],2.3,b.gold,18);
  b.block(3,17.5,1.9,6,8,1.8,b.brass,.34);
  for (const y of [14.7,20.2]) b.block(7,y,1.9,4,2.6,1.8,b.brass,.38);
};

export function wax(b: Workshop, x: number, y: number, z: number, r: number) {
  for (let i=0; i<13; i++) {
    const a = i*tau/13;
    b.disk(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,z+.42,r*(.25+.12*Math.sin(i*7)),.68,b.red,.25,12);
  }
  b.disk(x,y,z+.48,r,1,b.red,.34);
  b.ring(x,y,z+.46,r*.76,r*.065,enamel('#5c1510'),32);
}

export const letter: Drawing = b => {
  b.block(0,0,0,61,40,1.4,b.vellum,1.1,.24);
  b.slab([[-30,-19],[30,-19],[0,6]],.55,.5,matte('#ffe9ba'));
  for (const s of [-1,1]) {
    b.rod([0,6,.6],[s*30,-19,.6],.23,b.bronze);
    b.rod([s*10,-1,.28],[s*30,19,.28],.18,b.bronze);
  }
  wax(b,0,3,1,6);
  for (const s of [-1,1]) b.curve([0,6,1.6],[s*5,4,1.6],[0,0,1.6],.44,b.brass,8);
};

const reel: Drawing = b => {
  b.disk(0,0,1,6.78,2.2,b.recess,.37);
  b.disk(0,0,2.2,6.25,1.82,b.brass,.61);
  b.disk(0,0,2.56,5.16,.78,b.ivory,.33);
};
const catchPlate: Drawing = b => {
  b.block(0,0,1.3,52,11,2.62,b.bronze,2.8,.81);
  b.block(0,0,2.14,50.2,9.88,1.64,b.brass,2.2,.74);
  b.block(0,0,2.24,40.26,7.69,.49,b.ivory,.92,.29);
  for (const x of [-22.61,22.61]) b.screw(x,0,2.42,1.06);
};
const bell: Drawing = b => {
  b.disk(-21,0,2.41,5.43,1.6,b.bronze,.47);
  b.lathe(-21,0,[[5.2,2.26],[5.17,2.94],[4.82,4.23],[4,5.13],[2.5,5.85],[.3,6.31]],b.brass);
  b.screw(-21,0,6.31,.88);
};

export function catches(open: boolean, withBell = false): Piece[] {
  const pieces: Piece[] = [{draw: reel, x: 18, y:90}, {draw: catchPlate, x: 64, y:90, z: open ? -1 : 0}];
  if (withBell) pieces.push({draw:bell, x:64,y:90,z:open ? -1 : 0});
  return pieces;
}
