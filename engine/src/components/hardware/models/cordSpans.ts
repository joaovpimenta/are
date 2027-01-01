import { socketAt, type CordPoint } from '../../../mechanisms/cords';
import { azimuth, inclination } from '../software';
import { cloth, type Drawing, type Point } from '../Workshop';

export type HeldCord = CordPoint & { from: number };
export type Crossing = CordPoint & { over: number; under: number };
type Contact = { distance: number; sine: number; other: number; rise: number };
type Span = {
  a: CordPoint; b: CordPoint; dx: number; dy: number; length: number;
  lift: number; level: number; contacts: Contact[];
};

const clearance = 4.35;
const base = 5.15;
const drum = socketAt(0, 0);
// The plugs feed the wires inwards before crossing the drum. Keep this
// scale uniform so every straight path still obeys the game's chord test.
const winding = .805;
const targetSpacing = 8.3;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Use the same projection as the instrument, including the parallax of
// the upper braid. A tap on its crest should find that particular crossing.
function crest(px: number, py: number, z: number): CordPoint {
  const x = drum.x + (px - drum.x) * winding;
  const y = drum.y + (py - drum.y) * winding;
  const depth = z * Math.cos(azimuth) - (x - 50) * Math.sin(azimuth);
  return {
    x: 50 + (x - 50) * Math.cos(azimuth) + z * Math.sin(azimuth),
    y: 50 + (y - 50) * Math.cos(inclination) + depth * Math.sin(inclination),
  };
}

// Lay the leads down in winding order, recomputing the contacts even
// between sockets. A lower strand can itself be crossing a third one.
export function layCords(ends: readonly number[], pin?: HeldCord) {
  const spans: Span[] = [];
  const crossings: Crossing[] = [];
  for (let i = 0; i < ends.length; i += 2) {
    const from = ends[i + 1] === pin?.from ? i + 1 : i;
    const held = ends[from] === pin?.from;
    const a = held && pin ? pin : socketAt(ends[from]), b = socketAt(ends[from ^ 1]);
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const line: Span = { a, b, dx, dy, length, lift: held ? 7.5 : 0, level: 0, contacts: [] };
    for (const [under, lower] of spans.entries()) {
      const det = dx * lower.dy - dy * lower.dx;
      if (Math.abs(det) < .001) continue;
      const x = lower.a.x - a.x, y = lower.a.y - a.y;
      const t = (x * lower.dy - y * lower.dx) / det;
      const u = (x * dy - y * dx) / det;
      if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
      const sine = Math.abs(det) / (length * lower.length);
      const rise = (lower.level + 1) * clearance;
      line.level = Math.max(line.level, lower.level + 1);
      line.contacts.push({ distance: t * length, sine, other: under, rise });
      lower.contacts.push({ distance: u * lower.length, sine, other: i / 2, rise: 0 });
      crossings.push({ ...crest(a.x + t * dx, a.y + t * dy, base + rise), over: i / 2, under });
    }
    spans.push(line);
  }
  // Keep the centres of adjacent tap targets clear at 320px, while
  // leaving each centre inside its own braid.
  for (const [i, p] of crossings.entries()) for (let j = 0; j < i; j++) {
    const q = crossings[j];
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (!d || d >= targetSpacing) continue;
    const dx = (p.x - q.x) * (targetSpacing / d - 1) / 2;
    const dy = (p.y - q.y) * (targetSpacing / d - 1) / 2;
    p.x += dx; p.y += dy; q.x -= dx; q.y -= dy;
  }
  return { spans, crossings };
}

export function braid(span: Span, color: string, index: number, over?: number, under?: number): Drawing {
  const { a, dx, dy, length, lift, contacts } = span;
  const sheath = cloth(color);
  return shop => {
    if (length < .2) return;
    function section(distance: number) {
      const along = distance / length;
      const end = Math.min(distance, length - distance);
      const neck = smooth(1.1, 5.5, end);
      const bendIn = winding + (1 - winding) * Math.max(0, 1 - end / 5) ** 2;
      let arch = 0, crown = 0, shade = 0;
      for (const c of contacts) {
        // A glancing intersection covers more of the cord than a right angle.
        const gap = Math.abs(distance - c.distance) * c.sine * winding;
        if (c.rise) {
          const selected = over === index && under === c.other;
          const bend = 1 - smooth(2.9, 11.8, gap);
          arch = Math.max(arch, bend * (c.rise + (selected ? 1.1 : 0)));
          crown = Math.max(crown, bend * (selected ? 1.65 : 1));
        } else {
          const selected = under === index && over === c.other;
          const shadow = 1 - smooth(1.55, selected ? 5.1 : 4.4, gap);
          shade = Math.max(shade, shadow * (selected ? .87 : .77));
        }
      }
      const rise = Math.max(arch * neck, lift * (1 - smooth(0, Math.min(22, length), distance)));
      const point: Point = [
        drum.x + (a.x + dx * along - drum.x) * bendIn,
        drum.y + (a.y + dy * along - drum.y) * bendIn,
        base + rise,
      ];
      return { point, radius: 1.48 + .14 * crown - .12 * shade, light: (1 + .14 * crown) * (1 - shade) };
    }
    const steps = Math.ceil(length / (shop.miniature ? 1.4 : .62));
    shop.tube(Array.from({length: steps + 1}, (_, i) => section(length * i / steps)), sheath);
    if (length < 14) return;
    for (const end of [false,true]) {
      const at = (d: number) => section(end ? length - d : d).point;
      shop.rod(at(1.05), at(2.32), 1.8, shop.black);
      shop.rod(at(1.93), at(2.22), 1.86, shop.brass);
    }
  };
}
