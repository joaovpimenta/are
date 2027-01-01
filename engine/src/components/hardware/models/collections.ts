import { enamel, matte, type Drawing, type Piece } from '../Workshop';
import { flourish } from './fittings';

function building(ordered: boolean): Drawing {
  return b => {
    const brick = matte(ordered ? '#34474a' : '#894533');
    const stone = matte('#d9b385');
    b.block(50,53,-.7,78,86,9,brick,1,.61);
    for (let i=0; i<17; i++) b.block(50,12+i*4.19,-.56,77,.24,.24,matte('#522a21'),.05,0);
    for (const x of [17,83]) {
      b.block(x,8,-1,7.2,9,6,brick,.42,.25);
      b.block(x,3.1,-.6,9,2.3,7,stone,.36,.31);
    }
    b.slab([[10,12],[21,5],[79,5],[90,12]],.12,6,b.iron);
    if (ordered) {
      b.block(50,7,.62,18,10,6,stone,.8,.41);
      b.slab([[39,4],[44,.5],[56,.5],[61,4]],1.2,5,b.iron);
      b.disk(50,6.7,2,5.44,2.52,b.brass,.45);
      b.disk(50,6.7,2.24,4.45,.52,b.ivory,.21);
      for (let tick=0;tick<12;tick++) {
        const a=tick*Math.PI/6;
        b.disk(50+3.67*Math.sin(a),6.7-3.67*Math.cos(a),2.45,.27,.44,b.iron,.1,8);
      }
      b.rod([50,6.7,2.54],[48,5.6,2.54],.42,b.iron,8);
    } else {
      b.slab([[35,11],[50,2],[65,11]],.62,5,stone);
      b.disk(50,7,1,2.93,1.53,b.paint,.46);
      b.ring(50,7,1.22,2.44,.39,b.brass,30);
    }
    for (let row=0; row<5; row++) {
      const y=12.1+row*17;
      b.block(50,y,1.64,row===0||row===4 ? 88 : 81.5,1.7,4.52,stone,.36,.24);
      b.block(50,y+.98,.55,81,.94,2.56,b.walnut,.12,.12);
    }
    for (const x of [12.4,87.6]) {
      for (let j=0; j<16; j++) b.block(x,15.5+j*4.1,.74,j%2 ? 4.28 : 6.1,3.91,2,stone,.44,.26);
    }
    b.block(50,89,-.45,84,15.61,7,b.walnut,1.22,.7);
    b.block(50,96.23,.62,87,2.18,7,stone,.47,.32);
  };
}
const facade=building(false), clockTower=building(true);
const minuteHand: Drawing = b => b.rod([0,0,2.75],[0,-3.31,2.75],.32,b.iron,8);
function windowFace(lit: boolean): Drawing {
  return b => {
    b.block(0,0,.83,13.6,14.61,1.7,b.walnut,2.87,.41);
    b.block(0,0,1.14,11.69,13.7,.66,b.brass,2.52,.43);
    b.block(0,0,1.61,10.5,12.23,.74,lit ? enamel('#ffd075') : enamel('#192928'),2.14,.2);
    b.block(0,-3.12,2,11,.67,.62,b.walnut,.21,.11);
    b.block(0,-4.51,2,.56,3.1,.77,b.walnut,.21,.09);
    b.block(0,6.73,2.51,15.1,1.42,2.56,b.ivory,.24,.24);
    for (const x of [-6.43,6.43]) {
      b.block(x,0,1.65,1.69,12,1.4,b.paint,.3,.24);
      for (const y of [-4.2,4.2]) b.block(x,y,1.95,1.73,.86,.6,b.brass,.26,.14);
    }
  };
}
const dark = windowFace(false), lit = windowFace(true);
const sash: Drawing = b => b.block(0,0,2.17,10.2,1.28,.73,b.wood,.31,.21);
export function room(i: number) { return { x:23.6+17.6*(i%4),y:20.64+17*Math.floor(i/4) }; }
export function inn(rooms: readonly boolean[], ordered=false): Piece[] {
  const hands = ordered ? [{draw:minuteHand,x:50,y:6.7,turn:rooms.filter(Boolean).length*Math.PI/6}] : [];
  return [{draw:ordered ? clockTower : facade}, ...hands, ...rooms.flatMap((v,i) => {
    const at=room(i);
    return [{draw:v ? lit : dark,...at},{draw:sash,x:at.x,y:at.y+(v?-2.14:5.45)}];
  })];
}

const windowFrame: Drawing = b => {
  b.block(50,50,-1,88,94,9,b.walnut,3.11,.95);
  b.block(50,43,-.46,83,77,1.14,b.brass,1.85,.67);
  b.block(50,43,0,81,75,1,b.iron,1.74,.53);
  for (const x of [11.6,88.4]) b.rod([x,7.5,.2],[x,78.3,.2],1.52,b.brass);
  b.screws(50,43,1.03,77,68,1.33);
};
const card: Drawing = b => {
  b.block(50,51,-1.36,92,91,11,b.walnut,3,1.2);
  b.block(50,42,-.47,87.9,81,1.86,b.vellum,1.12,.33);
  for (let j=0;j<=5;j++) {
    b.block(12+j*15.2,46.32,-.23,.26,70,.4,b.bronze,.07,0);
    b.block(50,11.32+j*14,-.21,76,.26,.41,b.bronze,.07,0);
  }
  for (const x of [9,91]) for (let j=0;j<13;j++) b.disk(x,6+6*j,-.18,.96,.49,b.walnut,.22,12);
  b.rod([9,82,.1],[91,82,.1],1.2,b.iron,18);
  b.rod([32,82,.1],[68,82,.1],1.38,b.black,22);
};
function pane(on: boolean): Drawing {
  return b => {
    b.block(0,0,.86,16.9,17.71,1.24,b.recess,.54,.37);
    b.block(0,0,1.12,15.69,16.34,.86,on ? b.brass : enamel('#274a59'),.38,.24);
    for (const i of [-1,1]) for (const j of [-1,1]) {
      b.slab([[i*7.1,0],[i*7.1,j*7.42],[0,j*7.42]],1.46,.67,on ? enamel('#f69c34') : enamel('#207065'));
      b.rod([i*7.1,0,1.63],[0,j*7.42,1.63],.44,b.brass,8);
    }
    b.disk(0,0,1.55,5.72,.57,b.brass,.3);
    b.disk(0,0,1.94,5.04,.57,on ? b.ivory : enamel('#532437'),.25);
  };
}
const night = pane(false), day = pane(true);
const punch: Drawing = b => {
  b.disk(0,0,.3,5.86,.71,b.bronze,.39);
  b.disk(0,0,.76,5.29,.71,b.recess,.39);
  b.rod([-4,4,.85],[4,4,.85],.18,b.brass);
};
export function cell(glass: boolean, i: number) {
  return glass ? {x:23.56+i%4*17.63, y:15.4+18.32*Math.floor(i/4)} :
    {x:19.6+i%5*15.2, y:18.32+14*Math.floor(i/5)};
}
export function register(glass: boolean, selected: readonly boolean[]): Piece[] {
  const parts: Piece[] = [{ draw: glass ? windowFrame : card }];
  selected.forEach((v,i) => {
    if (glass) parts.push({draw:v ? day : night, ...cell(true,i), turn:v ? Math.PI/2 : 0});
    else if (v) parts.push({draw:punch,...cell(false,i)});
  });
  return parts;
}

const tin: Drawing = b => {
  b.block(50,64,-1.1,93,65,9,b.walnut,3,1.36);
  b.block(50,56,-.46,90.13,49,1.46,b.brass,2.16,.56);
  b.block(50,56,0,88.7,47.64,1,b.paint,1.43,.42);
  b.block(50,17,-1.16,93,29,6,b.wood,2.64,1.16);
  b.block(50,16,.36,84,21,2.21,b.vellum,.84,.41);
  for (const d of [-1,1]) {
    b.rod([50+d*21,30,1],[50+d*34,30,1],1.78,b.brass,18);
    flourish(b,50+d*40,7,.62,-d,1);
  }
};
const pigments: Record<string,string> = {
  vermelho:'#c5241b', azul:'#1955af', verde:'#187146', amarelo:'#ffcf29', roxo:'#803397',
  laranja:'#f47c22', rosa:'#e45e90', ciano:'#40c7da', branco:'#fcf8e2', preto:'#181616',
};
function paint(name: string) { return pigments[name.toLocaleLowerCase('pt-BR')] ?? '#c3934a'; }
export function paintAt(i: number) { return {x:15.2+17.42*(i%5),y:41.7+Math.floor(i/5)*23.27}; }
function pigment(name: string): Drawing {
  return b => {
    b.disk(0,0,.86,7.72,1.28,b.black,.47);
    b.disk(0,0,1.47,7.14,1.31,b.brass,.48);
    b.lathe(0,0,[[6.32,1.12],[6.15,1.88],[5.3,2.63],[3,3.06]],enamel(paint(name)),32);
    b.ring(0,0,1.9,6.43,.59,b.gold,32);
  };
}
function stroke(name: string): Drawing {
  return b => {
    const color=matte(paint(name));
    for (let j=0; j<6; j++) {
      b.block(-4+j*1.48,Math.sin(j*2),.88,1.91,11.1+Math.cos(j*3),.65,color,.74,.14,.21);
    }
  };
}
export function paints(names: readonly string[], order: readonly string[]): Piece[] {
  const samples=order.slice(-7);
  return [{draw:tin}, ...names.map((name,i) => ({draw:pigment(name),...paintAt(i)})),
    ...samples.map((name,i) => ({draw:stroke(name),x:50+(i-(samples.length-1)/2)*10.51,y:16}))];
}
