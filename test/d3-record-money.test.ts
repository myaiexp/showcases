// Tests the record-money model and layout against the vendored RIAA csv
import { readFileSync } from 'node:fs';
import * as d3 from 'd3';
import { describe, expect, it } from 'vitest';
import type { RiaaRow } from '../packages/d3/shared/data.ts';
import { CHAPTERS, GROUP_ORDER, VIEWS, facts, focusOf, layers, modeOf, peak, rangeOf, series, trough } from '../packages/d3/examples/record-money/story.ts';
import { computeLayout } from '../packages/d3/examples/record-money/layout.ts';

const text = readFileSync('packages/d3/docs/repo/docs/public/data/riaa-us-revenue.csv', 'utf8');
const rows = d3.csvParse(text, d3.autoType) as unknown as RiaaRow[];
const s = series(rows);

describe('record-money story', () => {
  it('has one value per group and year, and the groups sum to the total', () => {
    expect(s.groups).toEqual([...GROUP_ORDER]);
    for (const g of s.groups) expect(s.byGroup.get(g)).toHaveLength(s.years.length);
    const byYear = d3.rollup(rows, (v) => d3.sum(v, (d) => d.revenue), (d) => +d.year);
    s.years.forEach((y, i) => {
      expect(s.total[i]).toBeCloseTo(byYear.get(+y)!, 6);
      expect(d3.sum(s.groups, (g) => s.byGroup.get(g)![i]!)).toBeCloseTo(s.total[i]!, 6);
    });
  });

  it('finds the peak as the maximum, in 1999, and the trough after it', () => {
    const p = peak(s);
    expect(p.year).toBe(1999);
    expect(p.value).toBe(d3.max(s.total));
    const t = trough(s);
    expect(t.index).toBeGreaterThan(p.index);
    expect(t.value).toBe(d3.min(s.total.slice(p.index)));
    expect(t.year).toBe(2014);
  });

  it('derives the facts the copy states', () => {
    const f = facts(s);
    expect(f.loss).toBeCloseTo(f.peak.value - f.trough.value, 6);
    expect(f.lossShare).toBeGreaterThan(0);
    expect(f.lossShare).toBeLessThan(1);
    expect(f.crossover).not.toBeNull();
    expect(f.crossover!).toBeGreaterThan(f.trough.year - 10);
    expect(d3.sum([...f.lastShare.values()])).toBeCloseTo(1, 6);
  });

  it('names a known view in every chapter, once each', () => {
    expect(CHAPTERS.map((c) => c.view).sort()).toEqual([...VIEWS].sort());
    const f = facts(s);
    for (const c of CHAPTERS) {
      expect(['total', 'stack', 'share']).toContain(modeOf(c.view));
      const r = rangeOf(c.view, f);
      if (r) expect(r[0]).toBeLessThan(r[1]);
      const focus = focusOf(c.view);
      if (focus) expect(s.groups).toContain(focus);
    }
  });

  it('builds stacked layers that end at the total, and shares that end at 1', () => {
    const stack = layers(s, 'stack');
    const share = layers(s, 'share');
    s.total.forEach((t, i) => {
      expect(stack.at(-1)!.points[i]![1]).toBeCloseTo(t, 6);
      expect(share.at(-1)!.points[i]![1]).toBeCloseTo(1, 9);
    });
    expect(layers(s, 'total')[0]!.points[3]).toEqual([s.total[3], s.total[3]]);
  });
});

describe('record-money layout', () => {
  it.each([[340, 320], [390, 600], [560, 320], [900, 600], [1200, 720]])('fits %i x %i', (w, h) => {
    const l = computeLayout(w, h, w <= 560 && h <= 320);
    expect(l.plot.w).toBeGreaterThan(120);
    expect(l.plot.h).toBeGreaterThan(100);
    expect(l.chart.w).toBeLessThanOrEqual(w);
    if (l.story) {
      expect(l.story.w).toBeGreaterThan(0);
      expect(l.story.h).toBeGreaterThan(0);
      expect(l.chart.w + (l.wide ? l.story.w : 0)).toBe(w);
    }
  });
});
