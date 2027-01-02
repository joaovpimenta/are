import { enamel, matte, tau, timber, type Drawing, type Piece, type Workshop } from '@are/engine/components/hardware/Models';
import { benches, exhibit } from './exhibits';

// A paper pop-up has two constraints. Its feet stay on the leaf as the
// slats slide towards the hinge, and only one insert may stand at a time.
export function fold(angle: number) {
  const distance = Math.acos(Math.cos(angle));
  const t = Math.min(1, distance / (Math.PI / 4));
  const closed = t*t*(3-2*t);
  const lean = closed*Math.PI/2;
  return { height: Math.cos(lean), forward: Math.sin(lean), depth: 1-closed, hidden: t>=.9999 };
}

// The room is a pop-up mounted across two sewn signatures. Heights are
// measured up from the page, z runs from the back wall towards the reader.
export type Mount = { x: number; h: number; z: number; size: number; lean: number };
function mount(x: number, h: number, z: number, size: number, lean = 0): Mount {
  return {x,h,z,size,lean};
}

export const positions = [
  [mount(-85,60,-44,106),mount(9,85,-65,74),mount(92,105,-108,69),
    mount(100,41,-26,59,-.31),mount(-30,26,67,74,-.87),mount(77,26,78,64,-.91)],
  [mount(-66,104,-111,90),mount(60,101,-111,98),
    mount(-94,29,12,65,-.8),mount(0,36,58,89,-.87),mount(94,29,12,65,-.8)],
  [mount(-89,95,-103,87),mount(12,101,-111,80),mount(102,93,-107,66),
    mount(-75,29,44,80,-.86),mount(17,24,76,67,-.92),mount(99,26,19,66,-.83)],
  [mount(-92,105,-110,73),mount(-5,105,-110,73),mount(88,105,-110,75),
    mount(-104,26,27,62,-.81),mount(-29,27,59,65,-.87),mount(50,29,45,68,-.78),mount(111,39,-19,44)],
];

const ink = matte('#182b3e'), cream = matte('#ffedbe'), cherry = enamel('#98273a');
const board = timber('#63311f'), night = matte('#122033');
const moon = matte('#ffe088'), lampGlass = enamel('#ffc24b');
const books = [enamel('#26594d'),matte('#a04332'),matte('#394466'),enamel('#9b6936'),matte('#78222f')];
const blank: Drawing = () => {};

function star(b: Workshop, x: number, y: number, z: number, size: number) {
  for (const a of [0,Math.PI/4]) b.block(x,y,z,size,size,.72,b.gold,.19,.11,a);
}

export const bookBase: Drawing = b => {
  for (const side of [-1,1]) {
    const x = side*79;
    b.block(x,14,148,159,7,296,b.paint,3,.88);
    b.block(x,10,146,157,2.7,292,b.brass,1.23,.54);
    for (let j=0; j<4; j++) {
      b.block(x,8-j*2,143-j,154-j,1.94,286-2*j,j%2 ? cream : b.vellum,.84,.31);
    }
    b.block(x,.42,138,151,1.64,276,b.vellum,.61,.26);
    for (const edge of [0,2]) {
      const m = edge ? b.brass : b.bronze;
      for (const z of [133-edge,-133+edge]) b.rod([x-71,-.49,z],[x+71,-.49,z],.3,m,6);
      for (const a of [-1,1]) b.rod([x+a*(71-edge),-.49,-133],[x+a*(71-edge),-.49,133],.31,m,6);
    }
    for (const z of [-125,125]) {
      const d = Math.sign(z);
      b.rod([145*side,-.58,z-d*9],[136*side,-.58,z],.59,b.bronze,8);
      b.rod([145*side,-.58,z],[140*side,-.58,z-d*5],1.06,b.brass,8);
      for (const j of [0,1,2]) b.ball((131-3*j)*side,-.46,z,1.13-j*.23,b.bronze);
    }
    for (const z of [-135,135]) {
      b.block(153*side,12,z+8,9,7.5,16,b.brass,1,.71);
      b.screw(side*153,12,z+8.16,1.52);
    }
  }
  b.rod([0,9,-146],[0,9,146],6.7,b.walnut,18);
  b.rod([0,.5,-142],[0,.5,141],1.7,b.brass,14);
  b.block(97,10,151,16,1.26,35,cherry,.33,.32);
  b.block(97,15,151,16,11,.74,cherry,.31,.13);
  b.slab([[89,21],[97,21],[89,27]],151,.83,cherry);
  b.slab([[97,21],[105,21],[105,27]],151,.83,cherry);
  star(b,97,15,151.56,4.4);
};

function lamp(b: Workshop, x: number, h: number, z: number) {
  const turned: Drawing = m => {
    m.lathe(0,0,[[10,0],[10,2],[8,3.6],[5,4.6],[4.8,6.4],[2,9],[2,23],[5,26],[7.2,27.1],[8.9,30]],m.brass,28);
    m.lathe(0,0,[[6.8,29],[9.3,34],[10.2,40],[8.7,46],[6,49]],lampGlass,30);
    m.lathe(0,0,[[11,48],[11,49],[7,51],[3.4,54],[2,56]],m.brass,28);
    m.ball(0,0,56,2.5,m.bronze);
    for (const d of [-1,1]) m.curve([d*5,0,25],[d*18,0,42],[d*6,0,50],.75,m.brass);
  };
  b.fit({draw:turned,x,y:-h,z,tilt:-Math.PI/2});
  b.ring(x,-h-60,z,4,1,b.brass,28);
}
function bookcase(b: Workshop, x: number, y: number, z: number, count: number) {
  b.block(x,y,z,count*6.6+7,2.85,12,board,.55,.33);
  for (let i=0; i<count; i++) {
    const a=x+(i-(count-1)/2)*6.6;
    const h=17+(i*7)%11;
    b.block(a,y-1.5-h/2,z-.41,6.1,h,8,books[i%5],.95,.42);
    for (const d of [y-5,y+1-h]) b.block(a,d,z,5.2,.69,.77,b.brass,.2,.1);
  }
}
function windowAtNight(b: Workshop) {
  const x=-82;
  b.disk(x,-98,-115,44,3,b.brass,.83,64);
  b.block(x,-67,-115,88,63,3,b.brass,.51,.43);
  b.disk(x,-98,-114,41.6,3,night,.43,64);
  b.block(x,-67,-114,83,62,3,night,.33,.26);
  b.disk(x-16,-115,-112.4,12.1,1.4,moon,.47,40);
  for (const [a,y] of [[-3,128],[21,118],[33,103],[-30,95],[15,86]]) star(b,x+a,-y,-112.53,1.52);
  for (let i=0; i<8; i++) {
    const a=x-35+i*10, h=23+Math.sin(i*8)*12;
    b.block(a,-37-h/2,-110,10,h,2.43,ink,.35,.11);
    for (let j=0;j<h/8;j++) b.block(a,-41-j*7,-109.7,1.66,2.7,.6,moon,.3,.16);
  }
  b.rod([x,-139,-109],[x,-36,-109],1.26,b.brass);
  b.rod([x-42,-94,-109],[x+42,-94,-109],1.27,b.brass);
  b.block(x,-36,-106,94,4,17,board,1,.66);
}
function clock(b: Workshop,x: number,y: number) {
  b.disk(x,y,-110,18.76,9.42,b.brass,1.23,56);
  b.disk(x,y,-109.55,16.72,1,cream,.63,56);
  for (let i=0; i<12; i++) {
    const a=i*tau/12;
    b.block(x+13.76*Math.sin(a),y-13.76*Math.cos(a),-108.48,1.1,2.65,1.36,ink,.21,.11,a);
  }
  b.rod([x,y,-108],[x-8,y-3,-108],1,ink);
  b.rod([x,y,-107],[x+7,y-9,-107],.79,ink);
  b.screw(x,y,-105.45,1.8);
}
function desk(b: Workshop, x: number, z: number, height: number, width: number, depth: number) {
  b.block(x,-height*.5,z,width-5,height,depth,board,1.3,.75);
  b.block(x,-height,z+3,width,4.2,depth+5,b.wood,1.34,.87);
  b.block(x,-height+3,z+2,width,.86,depth+3,b.brass,.3,.19);
  b.block(x,-height*.48,z+.84,width-13,height*.61,2,b.brass,.62,.34);
  b.block(x,-height*.48,z+1.4,width-15.6,height*.61-2.2,1,b.paint,.61,.24);
  for (const d of [-1,1]) {
    const a=x+d*width*.31;
    b.disk(a,-height*.48,z+3.86,2.17,3.44,b.brass,.54,18);
    b.ring(a,-height*.48+2,z+4,2.27,.86,b.gold,20);
  }
}
// The stations share a binding, but the work surfaces tell different stories.
function workshopWiring(b: Workshop) {
  for (const {x,h,size,lean} of positions[1]) {
    if (lean) continue;
    const outlet = h - size*.48;
    for (const d of [-1,1]) {
      const a=x+d*16;
      b.rod([a,-outlet-5,-115],[a,-outlet+4,-115],1.16,b.brass);
      b.rod([a,-outlet+4,-115],[a+d*11,-49,-86],1.16,b.brass);
      for (let n=0;n<3;n++) b.rod([a,-outlet-3+3*n,-115],[a,-outlet-1+3*n,-115],3.54,b.ivory);
    }
    b.block(x,-43,-72,56,10,24,b.black,1.68,.48);
    for (let j=-6;j<=6;j++) b.rod([x+3.52*j,-47,-74],[x+3.52*j,-47,-91],1.56,j%2?b.bronze:b.brass,10);
    b.rod([x-22,-48,-80],[x+22,-48,-80],2.22,b.iron,12);
  }
  b.rod([0,-145,-114],[0,-36,-114],1.24,b.brass);
  for (const y of [68,119]) b.block(0,-y,-111,5,3.46,5,b.bronze,.85,.41);
}

function charts(b: Workshop) {
  for (const x of [-86,11,101]) {
    const d=x===11 ? -1 : 1;
    b.block(x,-37,-69,67,1,24,b.walnut,.33,.1);
    b.block(x,-38,-68,65,.93,23,b.vellum,.33,.1);
    for (let j=0;j<3;j++) {
      const z=-73-j*8;
      b.rod([x-29,-42,z],[x+29,-42,z],3.88,cream,12);
      b.rod([x-4,-42,z],[x+4,-42,z],4.04,j===1 ? cherry : b.brass,12);
      b.rod([x+29*d,-42,z],[x+29.6*d,-42,z],2.01,b.walnut,12);
    }
  }
  // Sextant and compass hang from small hooks above the rolled charts.
  for (const x of [-89,12,102]) {
    b.rod([x,-145,-116],[x,-135,-112],1.52,b.brass);
    b.ball(x,-144,-113,3,b.brass);
  }
}

function mailSlots(b: Workshop) {
  for (let j=0;j<6;j++) {
    const x=(j-2.5)*40;
    b.block(x,-49,-89,39,24,21,b.wood,1,.49);
    for (let n=0;n<2;n++) {
      const y=-43-n*11;
      b.block(x,y,-88.4,34,9,.88,b.walnut,.78,.36);
      b.block(x,y,-87.8,15,5,.88,b.brass,.34,.16);
      b.block(x,y,-87.3,12,3,.88,b.vellum,.21,.16);
      for (const side of [-1,1]) b.disk(x+13*side,y,-86.3,1.62,2.3,b.gold,.18,12);
    }
    if (j % 2) {
      b.block(x,-37,-60,27,1.85,16,b.vellum,.27,.1);
      b.rod([x,-38.3,-70],[x,-38.3,-62],1.61,cherry);
      b.rod([x-13,-38.3,-70],[x+13,-38.3,-70],1.61,cherry);
    }
  }
}

function bindery(b: Workshop, i: number) {
  b.block(0,-77,-120,297,154,6,i===3 ? board : i===2 ? ink : b.paint,3,.81);
  for (let j=-13;j<=13;j++) b.block(j*10.7,-77,-119,1.28,150,1.26,i===3 ? b.wood : i===2 ? matte('#2d445a') : b.trim,.48,.36);
  b.block(0,-13,-116,298,25,8,board,.92,.33);
  for (const y of [-151,-25,-10]) b.rod([-148,y,-115],[148,y,-115],1.58,b.brass,12);
  for (const d of [-1,1]) {
    const x=d*146;
    b.rod([x,0,-117],[x,-155,-117],3.32,b.paint,16);
    b.ball(x,-155,-117,4.7,b.brass);
    for (const y of [-5,-145,-149]) b.rod([x,y,-117],[x,y-2.46,-117],3.76,b.brass);
    b.rod([x,-72,-115],[x,-1.61,5],1.12,b.brass);
    b.ball(x,-72,-115,2.46,b.gold);
    b.block(x,-1.11,9,5.84,2,13,b.brass,.43,.32);
  }
  if (i===0) {
    windowAtNight(b);
    clock(b,-14,-129);
    bookcase(b,32,-119,-105,6);
    desk(b,12,-33,50,105,54);
    desk(b,100,-11,14,69,46);
    lamp(b,51,52,-54);
    // E-7, the mark stamped onto the brass key.
    for (const y of [-30,-24,-18]) b.rod([-1,y,-30],[7,y,-30],.91,b.gold);
    b.rod([-1,-30,-30],[-1,-18,-30],.91,b.gold);
    b.rod([10,-24,-30],[14,-24,-30],.88,b.gold);
    b.rod([17,-30,-30],[25,-30,-30],.91,b.gold);
    b.rod([25,-30,-30],[19,-18,-30],.91,b.gold);
    // The operator stands at the counter in front of the bay window.
    for (const x of [-94,-76]) {
      b.block(x,-11,-38,10,22,11,ink,3,.77);
      b.block(x,-4,-32,12,7,17,b.black,2,1);
    }
    b.rod([-85,-30,-44],[-85,-14,-44],18,cherry,26);
    b.block(-86,-14,-33,34,3,24,b.brass,.97,.45);
    b.block(98,-42,-100,71,4,30,b.wood,.73,.4);
    bookcase(b,99,-44,-94,9);
    desk(b,-107,76,17,49,42);
    lamp(b,-107,19,59);
  } else {
    desk(b,0,-47,35,260,61);
    if (i===1) workshopWiring(b);
    else if (i===2) charts(b);
    else mailSlots(b);
    for (const d of [-1,1]) lamp(b,132*d,1,-27);
    if (i===3) desk(b,110,2,19,51,33);
  }
  // Sloping writing desks under the instruments on the foreground leaf.
  for (const slot of positions[i]) if (slot.lean < -.5) {
    const { x,h,z,size,lean } = slot;
    const w=size*.85;
    b.block(x,-3.4,z+w*.3,w,6.2,w*.66,b.walnut,1.6,.64);
    b.block(x,-h*.55,z-w*.16,w*.73,h*1.08,w*.14,board,1,.61);
    b.fit({draw:m=>m.block(0,0,-4,w,w,5,b.wood,2,1),x,y:-h,z,tilt:lean});
  }
}

export function wall(index: number): Drawing {
  return b => bindery(b,index);
}

export function display(id: string): Drawing {
  const pieces=exhibit(id).build();
  return b => b.fit({draw:blank,x:-50,y:-50,children:pieces});
}
export function interior(index: number): Piece[] {
  return [{draw:wall(index)},...benches[index].objects.map((id,i) => {
    const p=positions[index][i];
    return {draw:display(id),x:p.x,y:-p.h,z:p.z,scale:p.size/100,tilt:p.lean};
  })];
}
