import type { PianoKey } from '../../../mechanisms/piano';
import { enamel, type Drawing, type Piece } from '../Workshop';
import { flourish } from './fittings';

const cabinet: Drawing = b => {
  const velvet = enamel('#812329');
  b.block(50,49,-2,96,88,14,b.walnut,4,1.8);
  b.block(50,27,-.68,94,41,3,b.brass,2.9,.87);
  b.block(50,27,-.15,92.5,39,1.62,b.wood,2.1,.92);
  b.block(50,27,.5,87,34,1.65,b.walnut,1.56,.96);
  b.block(50,69,0,92,48,3,b.recess,1.4,.95);
  b.block(50,48,.75,90,5,2,velvet,1,.33);
  b.block(50,92,.81,96,6.5,6,b.wood,1.2,.8);
  b.block(50,95,.1,94,1.8,3,b.brass,.5,.49);
  b.block(50,46.74,4.84,96,5.12,8,b.wood,1.2,.66);
  b.block(50,48.4,5.19,90,.54,.66,b.brass,.17,.14);
  for (const d of [-1,1]) {
    const x=50+d*45;
    b.block(x,68,3.64,5.1,48,6,b.walnut,1.5,.63);
    b.rod([x,13,1],[x,43,1],2.29,b.wood,20);
    for (const y of [13,17,38,42]) b.rod([x,y-.84,1],[x,y+.84,1],2.58,b.brass,20);
    for (const s of [-1,1]) flourish(b,50+d*39,27+s*14,1,-d,-s);
  }
  b.block(50,25,1.4,50,34,2.7,b.wood,2,.97);
  b.block(50,24,2.06,47,31,1.26,b.ivory,.72,.45);
  b.block(50,24,2.31,45.8,30,.4,b.vellum,.55,.22);
  b.block(50,40.45,4.1,55,3.51,4.79,b.walnut,1.3,.69);
  b.rod([24,40.62,4],[76,40.62,4],.61,b.brass);
};
const ebony: Drawing = b => {
  b.block(0,12.2,7.52,7.7,24.4,4.7,b.black,.91,.68);
  b.block(0,11.92,7.82,6.43,22.81,.63,enamel('#24201c'),.53,.32);
};
const ivory: Drawing = b => {
  b.block(0,20.67,3.11,11.69,41.5,3.28,b.ivory,.74,.55);
  b.block(0,20.48,3.44,11.42,40.81,.48,enamel('#fff5d9'),.46,.29);
};

export function piano(keys: PianoKey[], down: ReadonlySet<string>): Piece[] {
  return [{draw:cabinet}, ...keys.map(({x,black,note}) => ({
    draw:black ? ebony : ivory,x:8.4+84*x,y:49.1,tilt:down.has(note) ? .088 : 0,speed:42,
  }))];
}
