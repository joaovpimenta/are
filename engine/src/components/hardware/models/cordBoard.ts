import { crossings, initialCords, socketAt, sockets, type CordPoint } from '../../../mechanisms/cords';
import { inscribe } from './inscriptions';
import { cloth, enamel, metal, tau, type Drawing, type Piece, type Point } from '../Workshop';

export type HeldCord = CordPoint & { from: number };
type Movement = { pin?: HeldCord; near?: number; blockedBy?: number; targets?: readonly number[] };

const field = cloth('#173830');
const bone = enamel('#f8e4b5');
const copper = metal('#ba6643');
const casework: Drawing = b => {
  b.block(50, 49.9, -.45, 94, 96.8, 10, b.walnut, 7, 1.7);
  b.block(50, 49.9, -.08, 90, 93, 1, b.wood, 5.5, .6);
  b.block(50, 49.9, .14, 87.5, 91, .48, b.brass, 5, .33);
  b.block(50, 49.9, .3, 86.4, 90, .49, b.paint, 4.5, .2);
  b.screws(50, 50, .58, 79.5, 82.5, 1.4);
  // The outer porcelain chapter ring numbers the jacks like a clock.
  b.disk(50, 43.5, 1, 41, 1.7, b.walnut, .53, 96);
  b.ring(50, 43.5, 1.12, 40.34, 1.1, b.brass, 112);
  b.disk(50, 43.5, 1.16, 39.85, .63, bone, .21, 100);
  b.disk(50, 43.5, 1.36, 34.4, .66, field, .37, 100);
  b.ring(50, 43.5, 1.48, 34.24, .86, b.bronze, 100);
  for (let i = 1; i <= 60; i++) {
    if (i % 5 === 0 || i % 5 === 1 || i % 5 === 4) continue;
    const { x, y } = socketAt(i / 5, 38.7);
    b.block(x, y, 1.23, .22, 1.43, .12, b.walnut, .05, 0, i * tau / 60);
  }
  // Spring drum inside the Bakelite casing, visible between the cords.
  b.ring(50, 43.5, 1.42, 23.7, .37, b.brass, 80);
  b.ring(50, 43.5, 1.42, 22.9, .21, b.brass, 80);
  b.disk(50, 43.5, 1.67, 15.8, .7, b.walnut, .34, 72);
  b.ring(50, 43.5, 1.87, 15.2, 1.17, b.bronze, 72);
  for (let i = 0; i < 24; i++) {
    const { x, y } = socketAt(i / 2, 12.3);
    b.block(x, y, 1.84, 1.2, 4.1, .26, b.recess, .58, .14, i * tau / 24);
  }
  for (const r of [8, 8.84, 9.68]) b.ring(50, 43.5, 1.9, r, .91, copper, 48);
  b.disk(50, 43.5, 2.17, 7.6, .76, b.brass, .5, 48);
  b.disk(50, 43.5, 2.26, 6.45, .59, b.black, .26);
  b.screw(50, 43.5, 2.6, 3.1);
  for (const n of sockets) {
    const { x, y } = socketAt(n);
    if (b.miniature) {
      const mark = socketAt(n, 37.35);
      inscribe(b, String(n), [mark.x, mark.y, 1.24], 3.46, 2.8, .68, b.recess);
    }
    b.disk(x, y, 2.04, 5.65, 1.25, b.recess, .34);
    b.disk(x, y, 2.71, 5.25, 1.1, b.brass, .62);
    b.disk(x, y, 2.78, 4.24, .56, b.black, .18);
    b.ring(x, y, 2.95, 3.43, .74, b.gold, 32);
    b.disk(x, y, 3, 3.05, .35, b.recess, .09);
  }
  // Ejector, guides, and a small opening below the dial for the ticket.
  b.block(50, 89.8, .72, 65.3, 10.2, 1.1, b.brass, 1.9, .49);
  b.block(50, 89.8, .91, 63.9, 9.1, .6, b.black, 1.5, .32);
  b.block(50, 89.8, 1.04, 60.3, 7.26, .42, b.ivory, .94, .26);
  b.rod([19, 85, 2.1], [81, 85, 2.1], 1.16, b.iron);
  for (const x of [19, 81]) {
    b.rod([x - 1.76, 85, 2.1], [x + 1.76, 85, 2.1], 1.62, b.brass);
    b.screw(x, 89.9, 1.3, .99);
  }
};

const ticket: Drawing = b => {
  b.block(50, 5.9, 0, 57.5, 11.4, .55, b.vellum, .36, .15);
  for (const x of [23.6, 76.4]) {
    b.block(x, 6, .11, .21, 11, .16, b.red, .04, 0);
    for (let i = 0; i < 4; i++) b.disk(x + (x > 50 ? 1.34 : -1.34), 2.4 + 2.58 * i, .18, .48, .23, b.bronze, .07, 10);
  }
};

const hues = ['#ba3625', '#f0aa32', '#64d1b9', '#b28bd7', '#f6e5b9'];
const plugs: Drawing[] = hues.map((hue, k) => b => {
  b.disk(0, 0, 4.7, 2.83, 4.11, b.iron, .28);
  b.lathe(0, 0, [[3.6, 3.46], [4.62, 4.2], [4.62, 6.85], [4.1, 7.46]], b.black);
  b.ring(0, 0, 5.2, 4.6, .6, b.brass, 32);
  b.disk(0, 0, 7.9, 4.38, 1.16, b.brass, .33);
  b.disk(0, 0, 8.45, 3.7, 1, enamel(hue), .46);
  // A matching punch pattern on both ends also works without colour.
  const ink = k === 0 ? b.ivory : b.black;
  for (let i = 0; i <= k; i++) {
    const x = i === k && !(k % 2) ? 0 : i % 2 ? 1.39 : -1.39;
    const y = x === 0 || k === 1 ? 0 : k === 2 ? x : i < 2 ? -1.35 : 1.35;
    b.disk(x, y, 8.54, k ? .64 : 1.14, .23, ink, .15, 12);
  }
});
const lifted: Drawing = b => b.ring(0, 0, 3.28, 6.35, .81, b.ivory, 40);
const target: Drawing = b => {
  b.ring(0, 0, 3.23, 5.31, .79, b.gold, 40);
  b.ring(0, 0, 3.17, 4.35, .66, b.ivory, 32);
};

// A physical shutter covers a spare jack behind a taut cord. The matching
// ferrules on the two obstructing plugs make the stop readable without colour.
const shutter: Drawing = b => {
  b.block(0, 0, 3.55, 8.4, 2.38, .6, b.bronze, .9, .32, -.72);
  b.block(0, 0, 3.77, 7.45, 1.3, .35, b.brass, .46, .28, -.72);
};
const collar: Drawing = b => {
  b.ring(0, 0, 8.24, 5.15, .92, b.ivory, 40);
  b.ring(0, 0, 8.19, 5.84, .48, b.gold, 40);
  for (const x of [-5.6, 5.6]) b.block(x, 0, 8.59, 1.6, 2.84, .9, b.brass, .56, .2);
};

// Every lead clears the layer below it. A short sleeve at each end bends
// down to the jack. The plan view remains a chord even as it rises in depth.
function lead(a: CordPoint, b: CordPoint, h: number, k: number): Drawing {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const sheath = cloth(hues[k]);
  return shop => {
    if (length < .2) return;
    const arch = 4.76 + k * 3.08;
    const point = (t: number, z: number): Point => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, z];
    const edge = Math.min(.36, 10 / length);
    const start = point(0, 5.4 + h), finish = point(1, 5.4);
    const left = point(edge, arch + h * .7), right = point(1 - edge, arch);
    shop.curve(start, point(edge * .59, start[2]), left, 1.49, sheath, 9);
    shop.curve(left, point(.5, arch + 1.82 + h * .5), right, 1.49, sheath, 14);
    shop.curve(right, point(1 - edge * .59, 5.4), finish, 1.49, sheath, 9);
    if (length < 14) return;
    for (const t of [0, 1]) {
      const end = t ? finish : start;
      const u = t ? right : left;
      const sleeve = (r: number) => point(t ? 1 - r / length : r / length, end[2] + (u[2] - end[2]) * (r / (edge * length)) ** 2 * .74);
      shop.rod(sleeve(3.15), sleeve(5.3), 1.87, shop.black);
      shop.rod(sleeve(4.58), sleeve(5.11), 1.91, shop.brass);
    }
  };
}

// Cache the fixed spans by their two jacks, never the continuous drag samples.
// Moving one end then rebuilds only that cord, including on the CPU renderer.
const spans = new Map<number, Drawing>();
function span(k: number, a: number, b: number) {
  const key = k * 144 + (a - 1) * 12 + b - 1;
  let draw = spans.get(key);
  if (!draw) spans.set(key, draw = lead(socketAt(a), socketAt(b), 0, k));
  return draw;
}

export function cordBoard(ends: readonly number[] = initialCords, { pin, near, blockedBy, targets }: Movement = {}): Piece[] {
  const parts: Piece[] = [{ draw: casework },
    { draw: ticket, y: 85, z: 1.74, tilt: crossings(ends) ? Math.PI / 2 : 0, speed: 13 }];
  for (let i = 0; i < ends.length; i += 2) {
    const k = i / 2;
    const grabbed = ends[i] === pin?.from || ends[i + 1] === pin?.from;
    const a = ends[i + 1] === pin?.from ? ends[i + 1] : ends[i];
    const b = a === ends[i] ? ends[i + 1] : ends[i];
    const left = grabbed && pin ? pin : socketAt(a);
    const right = socketAt(b);
    const h = grabbed ? 7.5 : 0;
    parts.push({ draw: grabbed ? lead(left, right, h, k) : span(k, a, b) },
      { draw: plugs[k], x: left.x, y: left.y, z: h, speed: 0 },
      { draw: plugs[k], ...right, speed: 0 });
  }
  if (pin) {
    parts.push({ draw: lifted, ...socketAt(pin.from), speed: 0 });
    for (const n of sockets) {
      if (ends.includes(n)) continue;
      if (targets?.includes(n)) {
        parts.push({ draw: target, ...socketAt(n), z: n === near ? 1 : 0, scale: n === near ? 1.27 : 1 });
      } else parts.push({ draw: shutter, ...socketAt(n), speed: 0 });
    }
  }
  if (blockedBy !== undefined) {
    for (const n of ends.slice(blockedBy * 2, blockedBy * 2 + 2)) {
      parts.push({ draw: collar, ...socketAt(n), speed: 0 });
    }
  }
  return parts;
}
