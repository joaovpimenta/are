import { cloth, enamel, matte, type Drawing, type Piece } from '../Workshop';
import { azimuth, inclination } from '../software';
import { registrySymbols, sigil, waxSeal } from './sigils';

const desk: Drawing = b => {
  b.block(50,61,-2,93,71,8,b.walnut,3.4,1.3);
  b.block(50,61,-1,89,67,2,b.brass,2,.46);
  b.block(50,61,-.4,87.5,65.5,1,cloth('#194336'),1.73,.55);
  for (const x of [35.4,64.6]) b.block(x,63,1.46,1.7,61,3,b.wood,.78,.48);
  b.block(50,62.5,1.62,90,1.72,4,b.wood,.8,.49);
  b.screws(50,61,.21,84,62,.96);
  b.block(50,18,.84,79,25,1.38,b.vellum,1.16,.32);
  for (const y of [6.2,29.65]) {
    b.rod([7,y,.15],[93,y,.15],2.65,b.walnut,24);
    b.rod([10.4,y,.15],[89.6,y,.15],2.42,b.vellum,24);
    for (const x of [8,92]) b.rod([x-1.6,y,.15],[x+1.6,y,.15],3.42,b.brass,24);
  }
  b.block(50,31,1,80,1.37,1.72,b.brass,.5,.35);
};

const cradle: Drawing = b => {
  b.block(0,-6.7,.03,14.8,22.4,.79,b.recess,7.4,.28);
  b.block(0,0,.12,18.3,13.2,.81,b.bronze,6.6,.49);
  b.block(0,0,.29,17.4,12.3,.61,b.recess,6.15,.29);
};

const cap = enamel('#162326');
const stain = enamel('#801c22');
const ink = matte('#9e784d');
const guide = matte('#772227');

function handle(symbol: string, used: boolean): Drawing {
  return b => {
    // Turned handle, brass ferrule and the flat printing die. The top of the
    // handle itself is a bevelled brass bezel with a dark enamel bed.
    b.lathe(0,0,[[7.2,0],[7.58,.31],[7.58,2.15],[7.28,2.56],[4.18,3.22],[3.25,5.32]],b.brass,36);
    b.ring(0,0,.68,7.54,.51,used ? stain : b.bronze,32);
    b.lathe(0,0,[[3,4.8],[2.45,6.6],[2.34,8.22],[2.72,9.81],[4.56,11.97],
      [6.23,13.54],[7.32,15.17],[7.61,16.82],[7.51,18.04],[6.76,19.31]],b.wood,36);
    b.ring(0,0,4.75,3.45,.86,b.brass,28);
    b.ring(0,0,5.75,2.91,.58,b.gold,24);
    b.ring(0,0,16.86,7.51,.45,b.brass,36);
    b.lathe(0,0,[[6.81,18.96],[7.07,19.35],[6.78,19.89],[6.15,20.04],[5.91,19.68]],b.brass,40);
    b.disk(0,0,19.93,6.18,.58,used ? stain : cap,.18,40);
    sigil(b,symbol,19.93,used ? b.ivory : b.gold);
  };
}

// Stable drawings let both renderers reuse the meshes while a stamp moves.
function die(symbol: string) {
  return {
    ready: handle(symbol,false),
    used: handle(symbol,true),
    wax: Array.from({length:4},(_,i): Drawing => b => waxSeal(b,symbol,i)),
  };
}
const dies = new Map<string, ReturnType<typeof die>>(registrySymbols.map(mark => [mark,die(mark)]));
const plain = die('');

const ring: Drawing = b => b.ring(0,0,.94,6.45,.27,ink,40);
const target: Drawing = b => {
  b.ring(0,0,1,6.61,.56,guide,40);
  for (const sign of [-1,1]) {
    b.block(7.15*sign,0,1.12,2.18,.42,.28,guide);
    b.block(0,7.15*sign,1.12,.42,2.18,.28,guide);
  }
};

export type HeldStamp = { index: number; point?: { x: number; y: number; slot: number } };
export const paperY = 18;
export function rack(i: number) { return { x: 20.8 + (i%3)*29.2, y: 53 + Math.floor(i/3)*29.4 }; }
export function stampX(i: number, count: number) { return 50 + (i-(count-1)/2)*75/count; }

// The handle is well above the other stamps in transit. Undo the camera's
// oblique projection so the die, rather than its shadow, tracks the pointer.
function carry(point: NonNullable<HeldStamp['point']>, slot: number, slots: number) {
  const z = 26;
  // Ease into alignment near the centre without jumping at the cell boundary.
  const destination = stampX(slot,slots);
  const distance = Math.max(Math.abs(point.x-destination)*slots/37.5,Math.abs(point.y-paperY)/10);
  const pull = point.slot === slot ? 1 - distance*distance*(3-2*distance) : 0;
  const x = Math.min(91,Math.max(9,point.x + (destination-point.x)*pull));
  const y = Math.min(91,Math.max(16,point.y + (paperY-point.y)*pull));
  const dx = (x - 50 - Math.sin(azimuth)*z) / Math.cos(azimuth);
  const dy = (y - 50 - Math.sin(inclination)*(Math.cos(azimuth)*z - Math.sin(azimuth)*dx)) / Math.cos(inclination);
  return { x: dx+50, y: dy+50, z, tilt: -.65 + .31*pull, speed: 0 };
}

function handlePose(index: number, held: HeldStamp | null | undefined, next: number, slots: number) {
  const at = rack(index);
  if (held?.index !== index) return { x: at.x+.6, y: at.y+1, z: 6.63, tilt: -.91, speed: 25 };
  if (!held.point) return { x: at.x+.9, y: at.y-.98, z: 11, tilt: -.84, speed: 32 };
  return carry(held.point,next,slots);
}

// Custom lettering outside the registry's six dies follows the same cap.
export function capPosition(index: number, held: HeldStamp | null, next: number, slots: number) {
  const { x,y,z,tilt } = handlePose(index,held,next,slots);
  const h = z+19.93*Math.cos(tilt);
  return {
    x: 50 + Math.cos(azimuth)*(x-50) + Math.sin(azimuth)*h,
    y: 50 + Math.cos(inclination)*(y-50+19.93*Math.sin(tilt))
      + Math.sin(inclination)*(h*Math.cos(azimuth) - Math.sin(azimuth)*(x-50)),
  };
}

export function press(count: number, slots: number, order: readonly number[], striking = -1,
  symbols: readonly string[] = registrySymbols, held?: HeldStamp | null): Piece[] {
  const parts: Piece[] = [{ draw: desk }];
  const stamp = (i: number) => dies.get(symbols[i]) ?? plain;
  for (let i=0; i<slots; i++) {
    const mark = order[i];
    const draw = mark !== undefined && mark !== striking ? stamp(mark).wax[i%4] : i === order.length ? target : ring;
    parts.push({ draw, x: stampX(i,slots), y: paperY, scale: Math.min(1,4/slots) });
  }
  for (let i=0; i<count; i++) {
    const at = rack(i);
    const slot = order.indexOf(i);
    const hit = striking === i && slot >= 0;
    parts.push({ draw: cradle, x: at.x, y: at.y+1.1 });
    const pose = hit ? { x: stampX(slot,slots), y: paperY, z: 1.38, tilt: -.06, speed: 42 }
      : handlePose(i,held,order.length,slots);
    parts.push({ draw: slot < 0 || hit ? stamp(i).ready : stamp(i).used, ...pose });
  }
  return parts;
}
