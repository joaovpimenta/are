import { matte, type Workshop } from '../Workshop';
import { inscribe } from './inscriptions';

const ink = matte('#21191a');
const cream = matte('#ffe5ad');
const oxide = matte('#93391f');
const length = 72;
export const stationX = (fraction: number) => 49.5 + (fraction - .5) * length;

function print(b: Workshop, x: number, value: number) {
  const digits = String(value);
  const pitch = Math.min(2.79, 5.7 / digits.length);
  inscribe(b, digits, [x, -3.22, .29], 4.24, pitch, Math.min(.64, pitch * .23), cream);
}

// The ivory field carries one tick per band. The red travelling index and
// the figures share the same linear mapping, including the last short decade.
export function tuningScale(b: Workshop, min: number, max: number) {
  b.block(49.5,0,0,83.6,19.4,4,b.recess,2.9,.72);
  b.block(49.5,0,.1,82.1,18.35,1.6,b.vellum,2.5,.46);
  b.block(49.5,-3.22,.24,79.74,7.96,.32,ink,1.54,.12);
  for (const y of [-8.1,7.98]) b.block(49.5,y,.23,81,.42,.2,oxide,.07,0);
  b.block(49.5,6.15,.22,length+.4,.35,.18,ink,.04,0);
  const steps = Math.min(99, max - min);
  const interval = Math.max(1, Math.round((steps + 1) / 10));
  for (let i = 0; i <= steps; i++) {
    const value = min + Math.round(i * (max - min) / steps);
    const x = stationX((value - min) / (max - min));
    const major = i === steps || (i % interval === 0 && steps - i > interval * .6);
    const half = i % interval === Math.floor(interval / 2);
    const height = major ? 4.65 : half ? 3.45 : 2.27;
    b.block(x,6.1-height/2,.22,major ? .48 : half ? .37 : .26,height,.16,ink,.05,0);
    if (major) print(b, x, value);
  }
}
