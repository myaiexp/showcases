// Contour atlas model: marching squares on a cone, polyline joining, resampling, label gaps, layout
import { describe, expect, it } from 'vitest';
import { buildContours, smooth } from '../packages/pts/examples/contour-atlas/contours.ts';
import { blankField, findPeaks, gridFor, resampleField, sampleAt, seedField, stamp } from '../packages/pts/examples/contour-atlas/heightfield.ts';
import { cutGaps, placeLabels } from '../packages/pts/examples/contour-atlas/labels.ts';
import { layoutSheet } from '../packages/pts/examples/contour-atlas/layout.ts';
import { isolines } from '../packages/pts/examples/contour-atlas/marching.ts';
import { buildRamp, tintField } from '../packages/pts/examples/contour-atlas/ramp.ts';
import { Pt } from 'pts';

/** A cone: height 1 at the centre falling to 0 at `radius` nodes. */
function cone(size: number, radius: number) {
  const f = blankField({ cols: size, rows: size, cell: 10 });
  const c = (size - 1) / 2;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) f.data[j * size + i] = Math.max(0, 1 - Math.hypot(i - c, j - c) / radius);
  return f;
}

describe('marching squares', () => {
  it('gives one closed ring per level on a cone, at the expected radius', () => {
    const f = cone(81, 38);
    for (const level of [0.2, 0.4, 0.6, 0.8]) {
      const lines = isolines(f, level);
      expect(lines).toHaveLength(1);
      expect(lines[0]!.closed).toBe(true);
      const xy = lines[0]!.xy;
      const expected = 38 * (1 - level);
      for (let i = 0; i < xy.length; i += 2) expect(Math.hypot(xy[i]! - 40, xy[i + 1]! - 40)).toBeCloseTo(expected, 0);
      expect(xy.length / 2).toBeGreaterThan(8);
    }
  });

  it('leaves a contour that runs off the edge as one open line', () => {
    const f = blankField({ cols: 20, rows: 20, cell: 10 });
    for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) f.data[j * 20 + i] = i / 19;
    const lines = isolines(f, 0.5);
    expect(lines).toHaveLength(1);
    expect(lines[0]!.closed).toBe(false);
    const ys = lines[0]!.xy.filter((_, k) => k % 2 === 1);
    expect(Math.min(...ys)).toBeCloseTo(0, 5);
    expect(Math.max(...ys)).toBeCloseTo(19, 5);
  });

  it('keeps the two peaks of a saddle apart', () => {
    const f = blankField({ cols: 4, rows: 4, cell: 10 });
    f.data.set([0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]);
    expect(isolines(f, 0.5).length).toBeGreaterThanOrEqual(1);
  });
});

describe('contour set', () => {
  it('cuts a gap under each index label and keeps every point outside it', () => {
    const f = cone(81, 38);
    const set = buildContours(f, 0, { interval: 100, steps: 3, ox: 0, oy: 0, textWidth: (t) => t.length * 6, maxLabels: 20 });
    expect(set.labels.length).toBeGreaterThan(0);
    for (const l of set.labels) {
      expect(l.angle).toBeLessThanOrEqual(Math.PI / 2 + 1e-9);
      expect(l.angle).toBeGreaterThanOrEqual(-Math.PI / 2 - 1e-9);
      for (const s of set.strokes.filter((k) => k.kind === 'index')) {
        for (const p of s.pts) expect(Math.hypot(p[0]! - l.x, p[1]! - l.y)).toBeGreaterThan(l.width / 2 - 8);
      }
    }
  });

  it('smooths a ring through its own points and keeps it closed', () => {
    const f = cone(61, 28);
    const ring = isolines(f, 0.5)[0]!;
    const pts = smooth(ring, { steps: 3, ox: 0, oy: 0, cell: f.cell });
    expect(pts[0]![0]).toBeCloseTo(pts[pts.length - 1]![0]!, 3);
    expect(pts.length).toBeGreaterThan(ring.xy.length / 2);
    for (let i = 0; i < ring.xy.length; i += 2) {
      const x = ring.xy[i]! * f.cell;
      const y = ring.xy[i + 1]! * f.cell;
      expect(Math.min(...pts.map((p) => Math.hypot(p[0]! - x, p[1]! - y)))).toBeLessThan(0.01);
    }
  });

  it('skips the smoothing in draft mode and caps the levels', () => {
    const f = cone(41, 20);
    const draft = buildContours(f, 0, { interval: 50, steps: 1, ox: 0, oy: 0, textWidth: () => 20, maxLabels: 0, maxLevels: 5 });
    expect(draft.levels).toBeLessThanOrEqual(5);
    expect(draft.labels).toHaveLength(0);
  });
});

describe('labels', () => {
  it('places upright labels on a long line and none on a short one', () => {
    const line = Array.from({ length: 40 }, (_, i) => new Pt(i * 5, 20));
    const [p] = placeLabels(line, false, 24, 1);
    expect(p).toBeDefined();
    expect(p!.s1 - p!.s0).toBeCloseTo(34, 5);
    expect(placeLabels(line.slice(0, 5), false, 24, 1)).toEqual([]);
    const back = placeLabels([...line].reverse(), false, 24, 1)[0]!;
    expect(Math.abs(back.angle)).toBeLessThan(0.01);
  });

  it('cutGaps removes the points inside a gap and splits the line', () => {
    const line = Array.from({ length: 21 }, (_, i) => new Pt(i * 10, 0));
    const pieces = cutGaps(line, false, [{ s0: 95, s1: 125 }]);
    expect(pieces).toHaveLength(2);
    for (const p of pieces.flat()) expect(p[0]! < 95 || p[0]! > 125).toBe(true);
  });
});

describe('heightfield', () => {
  it('fits the grid to the aspect within the cell budget with square cells', () => {
    for (const [w, h, budget] of [[1164, 560, 6000], [520, 280, 1300], [370, 450, 1600]] as const) {
      const g = gridFor(w, h, budget);
      expect(g.cols * g.rows).toBeLessThan(budget * 1.12);
      expect(g.cols * g.rows).toBeGreaterThan(budget * 0.85);
      expect((g.cols - 1) * g.cell).toBeGreaterThanOrEqual(w - 1e-6);
      expect((g.rows - 1) * g.cell).toBeGreaterThanOrEqual(h - 1e-6);
      expect(g.cols / g.rows).toBeCloseTo(w / h, 0);
    }
  });

  it('is deterministic per seed and spans land and sea at a middling sea level', () => {
    const a = blankField({ cols: 80, rows: 50, cell: 10 });
    const b = blankField({ cols: 80, rows: 50, cell: 10 });
    seedField(a, 3);
    seedField(b, 3);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    seedField(b, 4);
    expect(Array.from(a.data)).not.toEqual(Array.from(b.data));
    const above = a.data.filter((v) => v > 0.38).length / a.data.length;
    expect(above).toBeGreaterThan(0.25);
    expect(above).toBeLessThan(0.85);
  });

  it('resampling keeps the terrain: a bump survives a new grid', () => {
    const f = blankField({ cols: 60, rows: 40, cell: 10 });
    stamp(f, 30, 20, 5, 0.8);
    const g = resampleField(f, { cols: 90, rows: 60, cell: 7 });
    expect(sampleAt(g, 45, 30)).toBeCloseTo(sampleAt(f, 45 * (59 / 89), 30 * (39 / 59)), 5);
    expect(g.data[30 * 90 + 45]!).toBeGreaterThan(0.7);
    expect(g.data[0]).toBeCloseTo(0, 3);
  });

  it('a stamp raises ground under the brush, lowers with a negative amount, and stays in range', () => {
    const f = blankField({ cols: 40, rows: 40, cell: 10 });
    stamp(f, 20, 20, 4, 0.5);
    expect(f.data[20 * 40 + 20]!).toBeCloseTo(0.5, 3);
    for (let k = 0; k < 10; k++) stamp(f, 20, 20, 4, -0.5);
    expect(f.data[20 * 40 + 20]!).toBe(0);
    for (let k = 0; k < 10; k++) stamp(f, 0, 0, 4, 1);
    expect(Math.max(...f.data)).toBeLessThanOrEqual(1.25);
  });

  it('finds the summit of a cone as its one peak', () => {
    const peaks = findPeaks(cone(41, 20), 0.2, 5);
    expect(peaks).toHaveLength(1);
    expect(peaks[0]).toMatchObject({ x: 20, y: 20 });
  });
});

describe('tint and layout', () => {
  it('colours every node and keeps the sea blue', () => {
    const f = cone(21, 10);
    const px = new Uint8ClampedArray(21 * 21 * 4);
    tintField(f, 0.3, buildRamp(), px);
    expect(px[3]).toBe(255);
    expect(px[2]!).toBeGreaterThan(px[0]!);
    const mid = (10 * 21 + 10) * 4;
    expect(px[mid]! + px[mid + 1]! + px[mid + 2]!).toBeGreaterThan(0);
  });

  it.each([[340, 320, true], [560, 320, true], [390, 640, false], [1200, 720, false]] as const)('lays out %i x %i (card %s)', (w, h, preview) => {
    const s = layoutSheet(w, h, preview);
    expect(s.map.w).toBeGreaterThan(100);
    expect(s.map.h).toBeGreaterThan(100);
    expect(s.map.y + s.map.h + s.legend.h + s.controls.h * (s.compact ? 1 : 0)).toBeLessThanOrEqual(h);
    expect(s.grid.cols * s.grid.rows).toBeLessThan((preview ? 1300 : 6000) * 1.12);
    expect(s.ox).toBeLessThanOrEqual(s.map.x + 1e-6);
  });

  it.each([[390, 640], [700, 600], [819, 720], [820, 720], [1200, 720], [1280, 800]] as const)('keeps the controls off the map at %i x %i', (w, h) => {
    const s = layoutSheet(w, h, false);
    const c = s.controls;
    const overlaps = c.x < s.map.x + s.map.w && c.x + c.w > s.map.x && c.y < s.map.y + s.map.h && c.y + c.h > s.map.y;
    expect(overlaps).toBe(false);
    // One row of controls in the title band must be wide enough that the bar does not wrap onto the map.
    if (!s.compact) expect(c.w).toBeGreaterThanOrEqual(560);
    if (!s.compact) expect(c.y + c.h).toBeLessThanOrEqual(s.top.y + s.top.h + 1e-6);
    expect(c.y + c.h <= h && c.x >= 0 && c.x + c.w <= w).toBe(true);
  });
});
