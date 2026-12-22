// Beat poster: tap-tempo estimates from noisy taps, and a split tree that always tiles the sheet
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import { bestSetting, breakWord, sizeFor, type Rect } from '../packages/pts/examples/beat-poster/layout.ts';
import { buildTree, layoutTree, retarget } from '../packages/pts/examples/beat-poster/tree.ts';
import { createPoster } from '../packages/pts/examples/beat-poster/poster.ts';
import { createTapper, RESET_MS } from '../packages/pts/examples/beat-poster/taptempo.ts';

describe('tap tempo', () => {
  it('reads about 120 BPM from noisy taps around 500 ms', () => {
    const rnd = seeded(5);
    for (let run = 0; run < 20; run++) {
      const tapper = createTapper();
      let t = 1000;
      let bpm: number | null = null;
      for (let i = 0; i < 7; i++) {
        bpm = tapper.tap(t);
        t += 500 + (rnd() - 0.5) * 60;
      }
      expect(bpm).not.toBeNull();
      expect(Math.abs(bpm! - 120)).toBeLessThan(9);
    }
  });

  it('resists one wild interval through the median', () => {
    const tapper = createTapper();
    let bpm: number | null = null;
    for (const t of [0, 500, 1000, 1500, 2300, 2800, 3300]) bpm = tapper.tap(t);
    expect(bpm).toBeCloseTo(120, 0);
  });

  it('gives nothing before four taps', () => {
    const tapper = createTapper();
    expect([0, 500, 1000].map((t) => tapper.tap(t))).toEqual([null, null, null]);
    expect(tapper.tap(1500)).toBeCloseTo(120, 5);
  });

  it('ignores a lone tap after a long pause and counts afresh', () => {
    const tapper = createTapper();
    for (const t of [0, 500, 1000, 1500]) tapper.tap(t);
    expect(tapper.tap(1500 + RESET_MS + 5000)).toBeNull();
    expect(tapper.count).toBe(1);
    expect(tapper.tap(1500 + RESET_MS + 5500)).toBeNull();
  });

  it('drops a double-reported touch and clamps absurd tempos', () => {
    const tapper = createTapper();
    tapper.tap(0);
    expect(tapper.tap(40)).toBeNull();
    expect(tapper.count).toBe(1);
    const slow = createTapper();
    let bpm: number | null = null;
    for (const t of [0, 1800, 3600, 5400]) bpm = slow.tap(t);
    expect(bpm).toBe(60);
  });
});

describe('split tree', () => {
  const sizes: [number, number, number][] = [[320, 270, 40], [520, 270, 40], [370, 470, 50], [1160, 600, 64], [200, 150, 60]];
  /** Problems found in one frame's cells: gaps (area), spill outside the sheet, overlaps, undersized cells. */
  const faults = (cells: Rect[], sheet: Rect, min: number): string[] => {
    const out: string[] = [];
    const total = cells.reduce((acc, c) => acc + c.w * c.h, 0);
    if (Math.abs(total - sheet.w * sheet.h) / (sheet.w * sheet.h) > 1e-6) out.push('area');
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      if (c.x < sheet.x - 1e-6 || c.y < sheet.y - 1e-6 || c.x + c.w > sheet.x + sheet.w + 1e-6 || c.y + c.h > sheet.y + sheet.h + 1e-6) out.push('spill');
      if (c.w < min - 1e-3 || c.h < min - 1e-3) out.push('small');
      for (let j = i + 1; j < cells.length; j++) {
        const d = cells[j]!;
        const ow = Math.min(c.x + c.w, d.x + d.w) - Math.max(c.x, d.x);
        const oh = Math.min(c.y + c.h, d.y + d.h) - Math.max(c.y, d.y);
        if (ow > 1e-6 && oh > 1e-6) out.push('overlap');
      }
    }
    return out;
  };

  it('tiles the sheet at every frame of a move, with no cell under the minimum', () => {
    const found: string[] = [];
    for (const [w, h, min] of sizes) {
      for (let seed = 1; seed <= 8; seed++) {
        const sheet = { x: 8, y: 8, w, h };
        const rnd = seeded(seed);
        const tree = buildTree(sheet, 9, min, rnd);
        for (let bar = 0; bar < 4; bar++) {
          retarget(tree, rnd);
          for (const t of [0, 0.3, 0.6, 1]) {
            const cells: Rect[] = [];
            layoutTree(tree, sheet, t, min, cells);
            if (cells.length < 1 || cells.length > 9) found.push('count');
            found.push(...faults(cells, sheet, min));
          }
        }
      }
    }
    expect(found).toEqual([]);
  });

  it('reaches the requested count on a sheet with room, and stops short on one without', () => {
    const count = (w: number, h: number, min: number): number => {
      const cells: Rect[] = [];
      layoutTree(buildTree({ x: 0, y: 0, w, h }, 9, min, seeded(3)), { x: 0, y: 0, w, h }, 1, min, cells);
      return cells.length;
    };
    expect(count(1100, 600, 64)).toBe(9);
    expect(count(100, 100, 60)).toBe(1);
  });

  it('is repeatable for a seed and varies across seeds', () => {
    const sheet = { x: 0, y: 0, w: 800, h: 500 };
    expect(buildTree(sheet, 8, 50, seeded(9))).toEqual(buildTree(sheet, 8, 50, seeded(9)));
    expect(buildTree(sheet, 8, 50, seeded(9))).not.toEqual(buildTree(sheet, 8, 50, seeded(10)));
  });

  it('puts the first word in the largest cell', () => {
    const sheet = { x: 0, y: 0, w: 900, h: 500 };
    const cells: Rect[] = [];
    layoutTree(buildTree(sheet, 7, 60, seeded(4)), sheet, 1, 60, cells);
    for (let i = 1; i < cells.length; i++) expect(cells[i - 1]!.w * cells[i - 1]!.h).toBeGreaterThanOrEqual(cells[i]!.w * cells[i]!.h);
  });
});

describe('type fitting', () => {
  const metrics = { whole: 7, parts: [3.4, 3.2] };

  it('sizes by the tighter of height and width, and never beyond the cell', () => {
    const box = { x: 0, y: 0, w: 300, h: 60 };
    const size = sizeFor(box, metrics, { rot: false, lines: 1 }, 6);
    expect(size * metrics.whole).toBeLessThanOrEqual(box.w - 12 + 1e-6);
    expect(size * 0.73).toBeLessThanOrEqual(box.h - 12 + 1e-6);
  });

  it('turns a tall narrow cell and breaks a wide word into two lines when that is larger', () => {
    expect(bestSetting({ x: 0, y: 0, w: 70, h: 400 }, metrics, 6).rot).toBe(true);
    expect(bestSetting({ x: 0, y: 0, w: 200, h: 200 }, metrics, 6).lines).toBe(2);
    expect(bestSetting({ x: 0, y: 0, w: 600, h: 70 }, metrics, 6)).toEqual({ rot: false, lines: 1 });
  });

  it('breaks at the space nearest the middle', () => {
    expect(breakWord('NINE FATHOMS')).toEqual(['NINE', 'FATHOMS']);
    expect(breakWord('DJ')).toBeNull();
  });
});

describe('poster state', () => {
  const words = ['A', 'B', 'C', 'D', 'E', 'F'];
  const m = words.map(() => ({ whole: 1, parts: [] }));

  it('lays out one slot per cell, easing to a new arrangement on a bar', () => {
    const poster = createPoster({ words, bpm: 120, count: 6, min: 40 });
    poster.layout({ x: 0, y: 0, w: 600, h: 400 }, m);
    expect(poster.slots).toHaveLength(6);
    const before = poster.slots.map((s) => ({ ...s.to }));
    // 120 BPM: a bar is 2 s. Run the clock from a part-way start across a few bars.
    for (let t = 1300; t < 9000; t += 16) poster.tempo.track(t), poster.update(t);
    expect(poster.slots).toHaveLength(6);
    expect(poster.slots.map((s) => s.to)).not.toEqual(before);
    for (const s of poster.slots) expect(s.to.w).toBeGreaterThanOrEqual(40 - 1e-3);
  });

  it('keeps its layout while held and moves again after', () => {
    const poster = createPoster({ words, bpm: 120, count: 6, min: 40 });
    poster.layout({ x: 0, y: 0, w: 600, h: 400 }, m);
    poster.hold = true;
    const before = JSON.stringify(poster.slots.map((s) => s.to));
    for (let t = 1300; t < 9000; t += 16) poster.tempo.track(t), poster.update(t);
    expect(JSON.stringify(poster.slots.map((s) => s.to))).toBe(before);
    poster.hold = false;
    for (let t = 9000; t < 15000; t += 16) poster.tempo.track(t), poster.update(t);
    expect(JSON.stringify(poster.slots.map((s) => s.to))).not.toBe(before);
  });
});
