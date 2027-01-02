// Adjacent entries are the permanent ends of a cord. Their order in the
// array is the winding order of the drum, from the bottom layer to the top.
export const initialCords = [2, 8, 4, 1, 12, 9, 11, 5, 10, 3] as const;
export const sockets = Array.from({ length: 12 }, (_, i) => i + 1);
export type CordPoint = { x: number; y: number };
export type CordContact = CordPoint & { blockedBy?: number };

const center = { x: 50, y: 43.5 };
const radius = 29.75;
export function socketAt(hour: number, r = radius): CordPoint {
  const angle = hour * Math.PI / 6;
  return { x: center.x + r * Math.sin(angle), y: center.y - r * Math.cos(angle) };
}

function interlaced(ends: readonly number[], i: number, j: number) {
  const low = Math.min(ends[i], ends[i + 1]);
  const high = Math.max(ends[i], ends[i + 1]);
  const inside = (n: number) => low < n && n < high;
  return inside(ends[j]) !== inside(ends[j + 1]);
}

export function crossings(ends: readonly number[]) {
  let count = 0;
  for (let i = 0; i < ends.length; i += 2) {
    for (let j = i + 2; j < ends.length; j += 2) {
      if (interlaced(ends, i, j)) count++;
    }
  }
  return count;
}

// A lower cord is pinned until the upper one has been unwound.
export function pinnedBy(ends: readonly number[], from: number) {
  const i = ends.indexOf(from);
  if (i < 0) return;
  for (let j = ends.length - 2; j > i; j -= 2) {
    if (interlaced(ends, i & ~1, j)) return j / 2;
  }
}

// Each stationary cord divides the circular work area into two halves. Once
// both ends are on the same side, the entire moving span must stay there.
// Clip the travel at FIRST contact, even if an event skipped over the wire.
export function tracePlug(ends: readonly number[], from: number, goal: CordPoint, at = socketAt(from)): CordContact {
  const i = ends.indexOf(from);
  const pinned = pinnedBy(ends, from);
  if (i < 0 || pinned !== undefined) return { ...socketAt(from), blockedBy: pinned };

  const fixed = socketAt(ends[i ^ 1]);
  const dx = goal.x - center.x, dy = goal.y - center.y;
  const scale = radius / Math.max(radius, Math.hypot(dx, dy));
  const x = center.x + scale * dx - at.x, y = center.y + scale * dy - at.y;
  let travel = 1;
  let blockedBy: number | undefined;
  for (let j = 0; j < ends.length; j += 2) {
    if (j === (i & ~1)) continue;
    const a = socketAt(ends[j]), b = socketAt(ends[j + 1]);
    const nx = a.y - b.y, ny = b.x - a.x;
    const side = (p: CordPoint) => (p.x - a.x) * nx + (p.y - a.y) * ny;
    const sign = Math.sign(side(fixed));
    const gap = sign * side(at);
    if (gap < 0) continue; // This crossing is already present and may be released.
    const approach = -sign * (nx * x + ny * y);
    if (approach <= 0) continue;
    // Leave room for the braid. The closest distinct socket is 3.98 units away.
    const contact = Math.max(0, gap - 3.5 * Math.hypot(nx, ny)) / approach;
    if (contact < travel) {
      travel = contact;
      blockedBy = j / 2;
    }
  }
  return { x: at.x + x * travel, y: at.y + y * travel, blockedBy };
}

export function movePlug(ends: readonly number[], from: number, to: number): readonly number[] {
  const index = ends.indexOf(from);
  if (index < 0 || !sockets.includes(to) || ends.includes(to) || !crossings(ends)) return ends;
  if (tracePlug(ends, from, socketAt(to)).blockedBy !== undefined) return ends;
  return ends.map((socket, i) => i === index ? to : socket);
}
