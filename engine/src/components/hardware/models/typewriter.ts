import { enamel, type Drawing, type Piece } from '../Workshop';

export const rows = [
  { letters: '1234567890', x: 10, y: 47.72 },
  { letters: 'qwertyuiop', x: 10, y: 57.12 },
  { letters: 'asdfghjkl', x: 14.5, y: 66.52 },
  { letters: 'zxcvbnm', x: 19, y: 75.92 },
];
export const pitch = 8.9;
export const eraseAt = { x: 87.3, y: 75.92 };

const body: Drawing = b => {
  for (const x of [14,86]) b.block(x,93,-3,13,6,9,b.black,2,.83);
  b.block(50,64,-1,91,59,11,b.black,6,1.31);
  b.block(50,64,-.55,89,57,2.7,b.brass,5,.45);
  b.block(50,64,0,87.5,55.5,1.38,b.paint,4.2,.66);
  b.block(50,61,.23,85.4,41,.57,b.recess,3,.36);
  b.block(50,36,-1,81,18,11,b.black,4,1.6);
  b.block(50,36,.47,79,15,3,b.paint,3,1.1);
  b.screws(50,65,.51,81,47,1.02);
  for (const x of [19.5,80.5]) {
    b.disk(x,36,1.48,7.33,1.6,b.black,.43);
    b.disk(x,36,2,6.3,1,b.iron,.51);
    for (let i=0;i<6;i++) b.disk(x+4*Math.cos(i*Math.PI/3),36+4*Math.sin(i*Math.PI/3),2.23,1.22,.36,b.recess,.12,12);
    b.screw(x,36,2.39,1.76);
  }
  for (let i=-13;i<=13;i++) {
    b.rod([50+i*1.72,33.3,1.1],[50+i*.91,42-5*(i/13)**2,1.69],.46,b.steel,7);
  }
  b.block(50,33.4,2.4,58,1.18,.38,enamel('#5c1510'),.3,.1);
  b.curve([27,34.3,2],[50,50.7,2],[73,34.3,2],1.08,b.brass,23);
  for (const row of rows) {
    for (let i=0; i<row.letters.length; i++) b.rod([row.x+pitch*i,row.y-6,1],[row.x+pitch*i,row.y,2.66],.62,b.brass,8);
  }
  for (const x of [25,75]) b.rod([x,77,1],[x,85,3],.96,b.brass);
};
const carriage: Drawing = b => {
  b.rod([9,25,1],[91,25,1],3.91,b.black,24);
  for (const x of [8.6,91.4]) {
    b.rod([x-3,25,1],[x+3,25,1],4.32,b.black,20);
    b.rod([x-1,25,1],[x+1,25,1],4.51,b.brass,20);
  }
  b.block(50,15,4.74,60,24,1.31,b.vellum,.4,.12);
  b.rod([14,23,5],[86,23,5],.61,b.steel);
  b.block(50,28,5.12,76,3.1,1.8,b.brass,.44,.42);
  for (let j=0;j<65;j++) b.block(18+j,27.4,5.23,.17,j%5===0 ? 1.62 : .8,.21,b.recess,.04,0);
  for (const x of [23,77]) b.rod([x-1.41,23,4.94],[x+1.41,23,4.94],1.72,b.black);
};
const lever: Drawing = b => {
  b.rod([0,0,1],[-4,-1,1],1.34,b.brass);
  b.rod([-4,-1,1],[-6,-12,3.5],1.14,b.steel);
  b.rod([-7,-12,3.5],[1,-12,3.5],1.1,b.brass);
  b.block(-3,-12,5.7,11.7,6.6,4,b.walnut,2,.62);
  b.block(-3,-12,6.1,9.54,5.6,.81,b.ivory,1.48,.36);
  // The return symbol is engraved on the handle so that it follows both
  // the moving carriage and the tilt of the lever.
  b.rod([-.37,-13.84,6.22],[-.37,-11.9,6.22],.39,b.recess,8);
  b.rod([-.37,-11.9,6.22],[-5.74,-11.9,6.22],.39,b.recess,8);
  for (const d of [-1,1]) b.rod([-5.74,-11.9,6.22],[-3.87,-11.9+d*1.46,6.22],.39,b.recess,8);
};
function cap(action = false): Drawing {
  return b => {
    b.disk(0,0,3,1.33,3.44,b.iron,.24,12);
    b.disk(0,0,4.1,3.94,2,b.brass,.35,24);
    b.disk(0,0,4.42,3.34,.54,action ? b.red : b.ivory,.15,24);
  };
}
const key = cap(), erase = cap(true);
const space: Drawing = b => {
  b.block(0,0,3.15,53,6.9,3.31,b.brass,2,.64);
  b.block(0,0,3.84,51.6,5.78,1.2,b.black,1.8,.4);
};

export function carriageOffset(typed: number, returned: boolean) {
  return returned ? 3 : -Math.min(3,typed*.49);
}

export function typewriter(typed: number, down: string | null, sent: boolean): Piece[] {
  const offset = carriageOffset(typed,sent || down === 'return');
  const parts: Piece[] = [
    {draw:body}, {draw:carriage,x:offset}, {draw:lever,x:13+offset,y:25,z:5,turn:down==='return'||sent ? .47 : 0},
    {draw:space,x:50,y:85.6,z:down===' ' ? -2 : 0},
    {draw:erase,...eraseAt,z:down==='erase' ? -2 : 0},
  ];
  for (const row of rows) Array.from(row.letters,(ch,i) => parts.push({
    draw:key,x:row.x+i*pitch+.36,y:row.y-.64,z:down===ch ? -2.4 : 0,speed:47,
  }));
  return parts;
}

const telegram: Drawing = b => {
  b.block(50,53,-1,94,86,9,b.walnut,3,1.35);
  b.block(50,32,0,87,58,1.5,b.vellum,1.4,.48);
  for (const x of [10,90]) b.block(x,32,.11,.24,53,.24,b.red,.08,.04);
  for (const y of [10,36,58]) b.block(50,y,.21,79,.19,.32,b.bronze,.04,0);
  for (let i=0; i<15; i++) {
    b.disk(14+i*5.15,6.4,.27,1,1,b.walnut,.16,14);
    b.disk(14+i*5.15,60,.12,.83,.4,b.walnut,.12,12);
  }
  b.block(50,78,.3,86,27,2.6,b.black,3,.77);
  b.screws(50,78,.87,79,20,1.24);
  b.disk(22,78,1.23,9,1.3,b.brass,.48);
  b.disk(22,78,1.73,7.84,.84,b.ivory,.38);
  b.block(54,78,1.14,37,14,1.23,b.iron,2,.76);
  b.block(54,78,1.5,32,10.2,.64,b.brass,1.3,.46);
  for (const x of [42,60]) b.screw(x,78,1.98,1.63);
  b.disk(79,78,1.33,5.3,1.32,b.brass,.61);
};
const hammer: Drawing = b => {
  b.block(14,0,4.55,37,3.61,3,b.brass,1,.5);
  b.disk(0,0,5.87,4.51,5,b.iron,.41);
  b.screw(0,0,6.24,2.3);
  b.disk(30,0,7.32,7.76,3.42,b.black,.92);
  b.ring(30,0,7.31,6.23,.54,b.gold,42);
};
export function telegraph(pressed: boolean): Piece[] {
  return [{draw:telegram},{draw:hammer,x:49,y:78,swing:pressed ? .106 : -.106}];
}
