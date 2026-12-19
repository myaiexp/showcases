// Broadsheet's pure layout: row intervals, column flow, headline fitting
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { layoutWithLines, measureLineStats, prepare, prepareWithSegments } from '@chenglou/pretext';
import { fitHeadline, flowColumns, freeIntervals, type Obstacle } from '../packages/pretext/examples/broadsheet/flow.ts';
import { resetPretext } from './pretext-stub.ts';

const FONT = '16px Test';
const TEXT =
  'The harbour board met on Thursday night and voted to keep the lamp burning through the winter, a decision that settles a long dispute among the people of the town and the islands beyond it.';

beforeEach(resetPretext);

describe('freeIntervals', () => {
  const circle: Obstacle = { kind: 'circle', cx: 100, cy: 100, r: 40 };

  it('splits a row through a circle in two and leaves a row above whole', () => {
    expect(freeIntervals(0, 200, 90, 110, [circle], 0, 10)).toHaveLength(2);
    expect(freeIntervals(0, 200, 20, 40, [circle], 0, 10)).toEqual([[0, 200]]);
  });

  it('uses the circle widest point inside the band and the gutter', () => {
    const [left, right] = freeIntervals(0, 200, 30, 62, [circle], 5, 10);
    // The band ends 38 above the centre: chord half-width sqrt(40² - 38²) = 12.5.
    expect(left![1]).toBeCloseTo(100 - Math.sqrt(40 * 40 - 38 * 38) - 5, 5);
    expect(right![0]).toBeCloseTo(100 + Math.sqrt(40 * 40 - 38 * 38) + 5, 5);
  });

  it('drops intervals narrower than minW', () => {
    const rect: Obstacle = { kind: 'rect', x: 30, y: 0, w: 140, h: 50 };
    expect(freeIntervals(0, 200, 0, 20, [rect], 0, 40)).toEqual([]);
    expect(freeIntervals(0, 200, 0, 20, [rect], 0, 20)).toEqual([[0, 30], [170, 200]]);
  });
});

describe('flowColumns', () => {
  const cols = [{ x: 0, w: 220 }, { x: 260, w: 220 }];

  it('matches layoutWithLines with no obstacles', () => {
    const p = prepareWithSegments(TEXT, FONT);
    const { lines } = flowColumns([p], [{ x: 0, w: 220 }], 0, 10_000, 20, [], { indent: 0 });
    expect(lines.map((l) => l.text)).toEqual(layoutWithLines(p, 220, 20).lines.map((l) => l.text));
  });

  it('continues into the next column where the first ended, and flags overflow', () => {
    const p = prepareWithSegments(TEXT, FONT);
    const all = layoutWithLines(p, 220, 20).lines.map((l) => l.text);
    const r = flowColumns([p], cols, 0, 60, 20, [], { indent: 0 });
    expect(r.overflow).toBe(true);
    const first = r.lines.filter((l) => l.col === 0);
    const second = r.lines.filter((l) => l.col === 1);
    expect(first).toHaveLength(3);
    expect(second[0]!.text).toBe(all[3]);
    expect(second[0]!.y).toBe(0);
    const roomy = flowColumns([p], cols, 0, 400, 20, [], { indent: 0 });
    expect(roomy.overflow).toBe(false);
  });

  it('sets lines on both sides of a circle', () => {
    const p = prepareWithSegments(TEXT.repeat(3), FONT);
    const circle: Obstacle = { kind: 'circle', cx: 160, cy: 50, r: 30 };
    const { lines } = flowColumns([p], [{ x: 0, w: 320 }], 0, 200, 20, [circle], { indent: 0 });
    const row = lines.filter((l) => l.y === 40);
    expect(row).toHaveLength(2);
    expect(row[0]!.x + row[0]!.w).toBeLessThanOrEqual(160);
    expect(row[1]!.x).toBeGreaterThanOrEqual(160);
  });

  it('indents later paragraphs, narrows the drop cap rows and justifies inner lines', () => {
    const a = prepareWithSegments(TEXT, FONT);
    const b = prepareWithSegments(TEXT, FONT);
    const { lines } = flowColumns([a, b], [{ x: 0, w: 220 }], 0, 400, 20, [], { indent: 14, dropCap: { w: 40, lines: 2 } });
    expect(lines[0]!.x).toBe(40);
    expect(lines[1]!.x).toBe(40);
    expect(lines[2]!.x).toBe(0);
    const firstOfB = lines.find((l) => l.para === 1)!;
    expect(firstOfB.x).toBe(14);
    const lastOfA = lines.filter((l) => l.para === 0).at(-1)!;
    expect(lastOfA.justify).toBe(0);
    const inner = lines[2]!;
    expect(inner.justify).toBeGreaterThan(0);
    const width = layoutWithLines(prepareWithSegments(inner.text, FONT), 1000, 20).lines[0]!.width;
    const gaps = inner.text.trim().split(' ').length - 1;
    expect(width + inner.justify * gaps).toBeCloseTo(inner.w, 3);
  });
});

describe('fitHeadline', () => {
  const head = 'Harbour Board Votes to Keep the Lamp Lit and the Last Ferry With It';
  const font = (px: number): string => `700 ${px}px Test`;

  it('returns the largest size within the line budget', () => {
    const fit = fitHeadline(head, font, 400, 3, 10, 80);
    expect(measureLineStats(prepare(head, font(fit.px)), 400).lineCount).toBeLessThanOrEqual(3);
    if (fit.px < 80) expect(measureLineStats(prepare(head, font(fit.px + 1)), 400).lineCount).toBeGreaterThan(3);
  });

  it('balances: narrower than the box, same line count', () => {
    const fit = fitHeadline(head, font, 400, 3, 10, 80);
    const p = prepare(head, font(fit.px));
    expect(fit.width).toBeLessThanOrEqual(400);
    expect(measureLineStats(p, fit.width).lineCount).toBe(measureLineStats(p, 400).lineCount);
  });
});
