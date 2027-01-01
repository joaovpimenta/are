import { describe, expect, it } from 'vitest';
import { crossings, initialCords, movePlug, pinnedBy, socketAt, sockets, tracePlug } from './cords';

describe('Operator’s cord board', () => {
  it('counts interlaced ends but not neighbouring or nested cords, including across twelve', () => {
    expect(crossings([11, 2, 12, 4])).toBe(1);
    expect(crossings([1, 12, 2, 3, 6, 9, 8, 7])).toBe(0);
    expect(crossings(initialCords)).toBe(7);
  });

  it('keeps the four lower leads pinned by the ivory cord and never exchanges plugs', () => {
    for (const n of initialCords.slice(0, 8)) {
      expect(pinnedBy(initialCords, n)).toBe(4);
      expect(tracePlug(initialCords, n, socketAt(6))).toEqual({ ...socketAt(n), blockedBy: 4 });
    }
    for (const from of [0, ...sockets]) for (const to of [0, ...sockets, 13, 3.5]) {
      const next = movePlug(initialCords, from, to);
      if (![3, 10].includes(from) || ![6, 7].includes(to)) {
        expect(next).toBe(initialCords);
      } else {
        expect(next.filter((v, i) => v !== initialCords[i])).toEqual([to]);
        expect(new Set(next).size).toBe(10);
        expect(crossings(next)).toBe(5);
      }
    }
  });

  it('stops at the first cord on a fast drag, even if the total number of crossings would stay the same', () => {
    const ends = movePlug(initialCords, 10, 6);
    expect(crossings(ends.map(n => n === 3 ? 10 : n))).toBe(crossings(ends));
    expect(movePlug(ends, 3, 10)).toBe(ends);
    const contact = tracePlug(ends, 3, socketAt(10));
    expect(contact.blockedBy).toBe(0);
    expect(contact.x).toBeGreaterThan(50);
    expect(contact.x).toBeLessThan(socketAt(3).x);
    const same = tracePlug(ends, 3, socketAt(10), contact);
    expect(same.x).toBeCloseTo(contact.x);
    expect(same.y).toBeCloseTo(contact.y);
    expect(tracePlug(ends, 3, socketAt(7), contact).blockedBy).toBeUndefined();
  });

  it('prevents rethreading an unwound span during a single drag or on the next move', () => {
    const clear = tracePlug(initialCords, 10, socketAt(6));
    expect(clear.blockedBy).toBeUndefined();
    expect(tracePlug(initialCords, 10, socketAt(10), clear).blockedBy).toBeDefined();
    const after = movePlug(initialCords, 10, 6);
    expect(movePlug(after, 6, 10)).toBe(after);
    // Moving laterally in an open lane is legal, even with no score change.
    expect(movePlug(after, 6, 7)).not.toBe(after);
  });

  it.each([
    [[10, 6], [3, 7], [1, 3], [5, 10]],
    [[3, 7], [1, 3], [11, 6], [7, 11]],
  ])('unlocks by geometry, independent of the placement order', (...moves) => {
    let ends: readonly number[] = initialCords;
    for (const [from, to] of moves) {
      const next = movePlug(ends, from, to);
      expect(next).not.toBe(ends);
      ends = next;
    }
    expect(crossings(ends)).toBe(0);
    expect(movePlug(ends, 8, 12)).toBe(ends);
  });

  it('leaves a way to untangle every reachable board without ever creating a new crossing', () => {
    // The plugs on a given cord are interchangeable. Keep the winding order.
    function key(ends: readonly number[]) {
      const pairs = [...ends];
      for (let i = 0; i < pairs.length; i += 2) {
        if (pairs[i] > pairs[i + 1]) [pairs[i], pairs[i + 1]] = [pairs[i + 1], pairs[i]];
      }
      return pairs.join(',');
    }
    function crossingMask(ends: readonly number[]) {
      let bits = 0;
      for (let i = 0; i < ends.length; i += 2) {
        for (let j = 0; j < i; j += 2) {
          bits = (bits << 1) | crossings([ends[i], ends[i + 1], ends[j], ends[j + 1]]);
        }
      }
      return bits;
    }
    const previous = new Map<string, string[]>([[key(initialCords), []]]);
    const canFinish = new Set<string>();
    for (const board of previous.keys()) {
      const ends = board.split(',').map(Number);
      const before = crossingMask(ends);
      if (!before) {
        canFinish.add(board);
        continue;
      }
      for (const to of sockets.filter(n => !ends.includes(n))) {
        for (const from of ends) {
          const next = movePlug(ends, from, to);
          if (next === ends) continue;
          if (crossingMask(next) & ~before) throw new Error(`New crossing on ${board} from ${from} to ${to}`);
          const id = key(next);
          if (!previous.has(id)) previous.set(id, []);
          previous.get(id)!.push(board);
        }
      }
    }
    // Reverse traversal includes lateral moves and cycles between free jacks.
    expect(canFinish.size).toBeGreaterThan(1);
    for (const solved of canFinish) for (const board of previous.get(solved)!) canFinish.add(board);
    expect(canFinish.size).toBe(previous.size);
  });
});
