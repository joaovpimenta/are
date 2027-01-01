import { enamel, matte, tau, type Drawing, type Piece, type Point } from '../Workshop';
import { key, letter } from './fittings';

const keyTag: Drawing = b => {
  b.curve([34,35,4],[30,60,5],[62,65,3],.65,b.bronze);
  b.block(67,65,3,27,16,1.3,b.brass,3,.75);
  b.block(67,65,3.29,24,13,.43,b.ivory,1.1,.31);
  // The designation E-7 is cut directly into the tag.
  for (const y of [61,65,69]) b.rod([58,y,3.4],[63,y,3.4],.55,b.recess,8);
  b.rod([58,61,3.4],[58,69,3.4],.55,b.recess,8);
  b.rod([65,65,3.4],[68,65,3.4],.55,b.recess,8);
  b.rod([70,61,3.4],[76,61,3.4],.55,b.recess,8);
  b.rod([76,61,3.4],[72,69,3.4],.55,b.recess,8);
};
const film: Drawing = b => {
  b.block(67,60,0,57,29,1,b.black,1.5,.41);
  b.block(74,60,.38,34,20,.64,b.vellum,.38,.18);
  for (let i=0;i<11;i++) for (const y of [47.4,72.5]) b.block(42+i*4.88,y,.23,2.96,2.11,.42,b.ivory,.34,.09);
  b.disk(34,43,1,29,6,b.black,.91,72);
  b.disk(34,43,2.56,28,.98,b.iron,.74,72);
  b.ring(34,43,2.9,26,.88,b.steel,72);
  for (let i=0;i<5;i++) {
    const x=34+15.76*Math.sin(i*tau/5),y=43-15.76*Math.cos(i*tau/5);
    b.disk(x,y,2.91,7.7,.59,b.recess,.16);
    b.ring(x,y,3,7.7,.69,b.steel,36);
    for (const a of [-2,2]) b.block(x,y+a,3.11,12,.39,.36,b.iron,.11,.1);
  }
  b.disk(34,43,4.71,6.56,2.44,b.brass,.64);
  b.screw(34,43,5.1,3,b.steel);
  b.rod([66,54,.54],[74,54,.54],.78,b.recess);
  b.rod([74,54,.54],[68,66,.54],.78,b.recess);
  for (const y of [54,60]) b.curve([77,y,.54],[92,y+2,.54],[77,y+6,.54],.79,b.recess,14);
};
const blueprint: Drawing = b => {
  const blue=matte('#235460');
  b.block(50,50,-1,91,63,1.68,b.brass,1.5,.46);
  b.block(50,50,.12,89,61,1.44,blue,1,.28);
  for (let i=0;i<=11;i++) b.block(9+i*7.4,50,.3,.19,57,.32,b.steel,.044,0);
  for (let i=0;i<=8;i++) b.block(50,22+i*7,.37,84,.2,.3,b.steel,.03,0);
  for (const x of [6,94]) b.rod([x,16.5,.3],[x,83.5,.3],2.62,b.ivory);
  b.block(19,42,.83,11.6,11.6,.62,b.ivory,.49,.18);
  b.block(39,57,.82,10.8,10.8,.69,b.ivory,.18,.16,Math.PI/4);
  b.block(39,57,1.21,8,8,.59,blue,.12,.05,Math.PI/4);
  b.slab([[58,34],[65,47],[51,47]],.92,.63,b.ivory);
  b.slab([[58,37],[62.8,45.7],[53.2,45.7]],1.23,.46,blue);
  for (const i of [-1,1]) b.slab([[78,48],[78+i*7.4,57],[78,66]],1.14,.72,b.ivory);
  for (const x of [25,46,65]) b.rod([x,51,.48],[x+5,51,.48],.38,b.brass);
};
const glass: Drawing = b => {
  b.ring(36,37,1,25.3,4.27,b.brass,64);
  b.ring(36,37,1,22.7,1.45,b.iron);
  b.curve([20,32,1],[23,19,1],[37,18,1],1.37,b.ivory);
  b.rod([54,55,1],[85,86,1],3.61,b.brass);
  b.rod([65,66,1],[87,88,1],5.17,b.walnut,24);
  for (const p of [64,86]) b.rod([p,p+1,1],[p+1.81,p+2.81,1],5.62,b.brass,24);
};
const stamp: Drawing = b => {
  b.block(50,74,1,62,13,16,b.brass,2,.94);
  b.block(50,81,0,57,6,13,b.red,1,.61);
  b.rod([50,38,1],[50,68,1],8,b.wood);
  b.ball(50,34,0,18,b.walnut);
  for (const y of [51,64]) b.rod([50,y,1],[50,y+3,1],10.14,b.gold,24);
};
export const operator: Drawing = b => {
  const hair=enamel('#412027'), skin=matte('#cd8456'), velvet=matte('#832532');
  b.ball(50,76,0,17,velvet);
  for (const d of [-1,1]) {
    b.rod([50+d*13,70,0],[50+d*20,88,4],4.3,velvet);
    b.ball(50+d*20,89,4,4.54,skin);
    b.block(50+5*d,68,14,9,12,2,b.ivory,.9,.38,d*.61);
  }
  b.disk(50,73,17,3.6,2.21,b.brass,.62);
  b.ball(50,36,0,27,hair);
  b.ball(61,17,-10,14,hair);
  b.ball(50,41,7,23,skin,40);
  for (let i=-3;i<=3;i++) {
    const a=i*.4;
    b.ball(50+18*Math.sin(a),42-20*Math.cos(a),15+3*Math.cos(a),7.1,hair,16);
  }
  for (const d of [-1,1]) {
    b.ball(50+8*d,42,28.91,2.11,b.recess,16);
    b.ball(49.5+8*d,41.22,30.67,.73,b.ivory,12);
    b.curve([50+5*d,36,29],[50+9*d,34,29],[50+12*d,37,27],.81,hair,7);
    b.rod([50+d*21,43,8],[50+d*29,43,8],8,b.black,20);
    b.rod([50+d*25,43,8],[50+d*27,43,8],8.53,b.brass,20);
    const arc: Point = [50+d*27,35,6];
    b.curve(arc,[50+d*26,6,6],[50,7,6],1.84,b.brass,17);
  }
  b.ball(50,46,29,2.17,skin);
  b.curve([46,50,28],[50,54,28],[54,50,28],.81,velvet,9);
  b.curve([75,47,15],[75,56,31],[58,54,28],1.23,b.iron,12);
  b.ball(58,54,29,2.77,b.black);
};

export type Artifact = 'key' | 'film' | 'map' | 'seal' | 'lens' | 'stamp' | 'operator';
export function evidence(name: Artifact): Piece[] {
  switch (name) {
    case 'key': return [{draw:key,x:49,y:46,scale:1.61,turn:-.83},{draw:keyTag}];
    case 'film': return [{draw:film}];
    case 'map': return [{draw:blueprint}];
    case 'seal': return [{draw:letter,x:50,y:47,scale:1.34,turn:-.15}];
    case 'lens': return [{draw:letter,x:50,y:45,scale:1.28,turn:-.03},{draw:glass,z:6,scale:.92}];
    case 'stamp': return [{draw:stamp}];
    case 'operator': return [{draw:operator}];
  }
}
