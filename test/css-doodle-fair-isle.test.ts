// Fair Isle's chart encoding, band layout and stitch grid sizing
import { describe, expect, it } from 'vitest';
import {
  CHART,
  MAX_ROWS,
  MIN_ROWS,
  clear,
  chartRows,
  gridSize,
  invert,
  layoutBands,
  mirror,
  motifChart,
  rowMask,
  stitchAt,
  toggle,
} from '../packages/css-doodle/examples/fair-isle/chart.ts';
import { chartCode, swatchCode } from '../packages/css-doodle/examples/fair-isle/knit.ts';
import { layout } from '../packages/css-doodle/examples/fair-isle/layout.ts';

describe('chart encoding', () => {
  it('puts column 0 in the lowest bit', () => {
    expect(rowMask('#.......')).toBe(1);
    expect(rowMask('...##...')).toBe(0b00011000);
    expect(rowMask('########')).toBe(255);
  });

  it('round-trips rows and edits', () => {
    const star = motifChart('star');
    expect(chartRows(star)).toHaveLength(CHART);
    expect(toggle(toggle(star, 2, 3), 2, 3)).toEqual(star);
    expect(toggle(star, 99, 0)).toBe(star);
    expect(invert(invert(star))).toEqual(star);
    expect(clear().some(Boolean)).toBe(false);
    const m = chartRows(mirror(toggle(clear(), 1, 4)));
    expect(m[4]).toBe('.#....#.');
  });
});

describe('band layout', () => {
  it('covers every row once, with the chart band in the middle', () => {
    for (let R = MIN_ROWS; R <= MAX_ROWS; R++) {
      const bands = layoutBands(R);
      let next = 1;
      for (const b of bands) {
        expect(b.from).toBe(next);
        expect(b.to).toBeGreaterThanOrEqual(b.from);
        next = b.to + 1;
      }
      expect(next - 1).toBe(R);
      const chart = bands.filter((b) => b.chart);
      expect(chart).toHaveLength(1);
      expect(chart[0]!.to - chart[0]!.from + 1).toBe(CHART);
    }
  });

  it('adds peeries as the swatch grows', () => {
    const tiles = (R: number): number => layoutBands(R).filter((b) => b.kind === 'tile' && !b.chart).length;
    expect(tiles(16)).toBe(0);
    expect(tiles(30)).toBe(2);
    expect(tiles(40)).toBe(4);
  });
});

/** Reads the chart band's row masks back out of the generated code and looks a stitch up as css-doodle would. */
function lookupFromCode(code: string, from: number, x: number, y: number): boolean {
  const block = code.match(new RegExp(`@match\\(y >= ${from} && [^)]*\\) \\{\\s*--bits: @match\\(([^\\n]*), 0\\);`));
  expect(block).not.toBeNull();
  const pairs = [...block![1]!.matchAll(/= (\d+), (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
  const mask = pairs.find(([i]) => i === (y - from) % 8)![1];
  return ((mask >> ((x - 1) % 8)) & 1) === 1;
}

describe('doodle code', () => {
  it('encodes the chart as per-row masks keyed on the column and row', () => {
    const chart = motifChart('heart');
    const state = { chart, cw: 0, swap: false };
    const code = swatchCode(32, 30, 10, state);
    const band = layoutBands(30).find((b) => b.chart)!;
    for (let y = band.from; y <= band.to; y++) {
      for (let x = 1; x <= 32; x++) {
        expect(lookupFromCode(code, band.from, x, y)).toBe(stitchAt(layoutBands(30), chart, 32, x, y));
      }
    }
    expect(code).toContain('@grid: 32x30 / 100%');
    expect(code).toContain('@shape(');
  });

  it('changes colours but not the grid when the chart or yarns change', () => {
    const a = swatchCode(32, 30, 10, { chart: motifChart('star'), cw: 0, swap: false });
    const b = swatchCode(32, 30, 10, { chart: motifChart('star'), cw: 1, swap: false });
    expect(a.split('\n')[1]).toBe(b.split('\n')[1]);
    expect(a).not.toBe(b);
    expect(chartCode(20, { chart: motifChart('rose'), cw: 2, swap: true })).toContain('@grid: 8 / 100%');
  });
});

describe('stitch grid', () => {
  const cases: [string, number, number, boolean][] = [
    ['phone full view', 390, 640, false],
    ['desktop full view', 1200, 720, false],
    ['card', 560, 320, true],
    ['phone card', 340, 320, true],
  ];
  it.each(cases)('keeps stitches tall and the cell count bounded: %s', (_n, w, h, preview) => {
    const lay = layout(w, h, preview);
    const g = gridSize(lay.swatch.w, lay.swatch.h, lay.stitchW);
    expect(g.cols % 8).toBe(0);
    expect(g.cols).toBeLessThanOrEqual(64);
    expect(g.rows).toBeLessThanOrEqual(64);
    expect(g.cols * g.rows).toBeLessThan(2500);
    const ratio = lay.swatch.h / g.rows / (lay.swatch.w / g.cols);
    expect(ratio).toBeGreaterThan(1.15);
    expect(ratio).toBeLessThan(1.6);
  });
});
