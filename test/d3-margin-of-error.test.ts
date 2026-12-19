// Margin of Error model: margins, the seeded city, polls, interval coverage, dot-plot stacks
import * as d3 from 'd3';
import { describe, expect, it } from 'vitest';
import {
  addPoll,
  cityRanks,
  CITY_SIZE,
  isMiss,
  makeCity,
  marginOfError,
  poll,
  sampleSize,
  shareOf,
  sizePosition,
  stackDots,
  summary,
  type PollResult,
} from '../packages/d3/examples/margin-of-error/poll.ts';

const city = makeCity(CITY_SIZE, 0.52, 4417);

describe('margin of error', () => {
  it('is about 4.8 points at n = 400 and p = 0.5', () => {
    expect(marginOfError(0.5, 400)).toBeCloseTo(0.048, 3);
  });
  it('includes the finite-population correction', () => {
    const plain = (p: number, n: number): number => 1.96 * Math.sqrt((p * (1 - p)) / n);
    expect(marginOfError(0.5, 1000) / plain(0.5, 1000)).toBeCloseTo(Math.sqrt(9000 / 9999), 10);
    expect(marginOfError(0.5, 1000) / plain(0.5, 1000)).toBeCloseTo(0.95, 2);
    expect(marginOfError(0.5, 2000) / plain(0.5, 2000)).toBeCloseTo(0.89, 2);
    expect(marginOfError(0.5, 10_000)).toBe(0);
  });
  it('roughly halves when the sample is four times as big, a bit more at large n', () => {
    expect(marginOfError(0.5, 1600) / marginOfError(0.5, 400)).toBeGreaterThan(0.45);
    expect(marginOfError(0.5, 1600) / marginOfError(0.5, 400)).toBeLessThan(0.5);
    expect(marginOfError(0.5, 8000) / marginOfError(0.5, 2000)).toBeLessThan(0.3);
  });
  it('interval width shrinks with the square root of n on average', () => {
    const rand = d3.randomLcg(5);
    const width = (n: number): number => d3.mean(d3.range(300), () => { const r = poll(city, n, rand); return r.hi - r.lo; }) ?? 0;
    expect(width(100) / width(400)).toBeGreaterThan(1.85);
    expect(width(100) / width(400)).toBeLessThan(2.15);
  });
});

describe('the city', () => {
  it('has exactly the asked share, deterministically', () => {
    expect(city.length).toBe(CITY_SIZE);
    expect(d3.sum(city)).toBe(5200);
    expect(shareOf(city)).toBe(0.52);
    expect(makeCity(CITY_SIZE, 0.52, 4417)).toEqual(city);
    expect(makeCity(CITY_SIZE, 0.52, 4418)).not.toEqual(city);
  });
  it('grows by whole voters as the share rises, keeping the earlier ones', () => {
    const a = makeCity(CITY_SIZE, 0.4, 4417);
    const b = makeCity(CITY_SIZE, 0.45, 4417);
    expect(d3.sum(b) - d3.sum(a)).toBe(500);
    for (let i = 0; i < CITY_SIZE; i++) expect(b[i]! >= a[i]!).toBe(true);
  });
  it('ranks every voter once', () => {
    const ranks = cityRanks(1000, 3);
    expect(new Set(ranks).size).toBe(1000);
  });
});

describe('a poll', () => {
  it('asks n distinct voters and reports their share', () => {
    const r = poll(city, 500, d3.randomLcg(1));
    expect(r.sample.length).toBe(500);
    expect(new Set(r.sample).size).toBe(500);
    expect(d3.max(r.sample)!).toBeLessThan(CITY_SIZE);
    expect(r.p).toBeCloseTo(d3.sum(r.sample, (i) => city[i]!) / 500, 12);
    expect(r.lo).toBeLessThan(r.p);
    expect(r.hi).toBeGreaterThan(r.p);
  });
  it('is deterministic for a seed', () => {
    expect(poll(city, 300, d3.randomLcg(8))).toEqual(poll(city, 300, d3.randomLcg(8)));
  });
  it('covers the truth in 93 to 97% of 2,000 polls at n = 500', () => {
    const rand = d3.randomLcg(11);
    const truth = shareOf(city);
    let covered = 0;
    for (let k = 0; k < 2000; k++) if (!isMiss(poll(city, 500, rand), truth)) covered++;
    expect(covered / 2000).toBeGreaterThan(0.93);
    expect(covered / 2000).toBeLessThan(0.97);
  });
});

describe('coverage at large n', () => {
  it('covers the truth in 93 to 97% of 1,000 polls at n = 2,000', () => {
    const rand = d3.randomLcg(12);
    const truth = shareOf(city);
    let covered = 0;
    for (let k = 0; k < 1000; k++) if (!isMiss(poll(city, 2000, rand), truth)) covered++;
    expect(covered / 1000).toBeGreaterThan(0.93);
    expect(covered / 1000).toBeLessThan(0.97);
  });
});

describe('the dot plot', () => {
  const lo = 0.37;
  const hi = 0.67;
  it('stacks as many dots in each bin as the bin holds, and one per poll', () => {
    const rand = d3.randomLcg(21);
    const values = d3.range(300).map(() => poll(city, 200, rand).p);
    const stack = stackDots(values, lo, hi, 0.005);
    expect(stack.counts.length).toBe(60);
    expect(d3.sum(stack.counts)).toBe(300);
    expect(stack.dots.length).toBe(300);
    const heights = new Map<number, number>();
    for (const d of stack.dots) heights.set(d.bin, Math.max(heights.get(d.bin) ?? 0, d.row + 1));
    stack.counts.forEach((count, bin) => expect(heights.get(bin) ?? 0).toBe(count));
    expect(stack.maxStack).toBe(d3.max(stack.counts));
    expect(new Set(stack.dots.map((d) => d.index)).size).toBe(300);
  });
  it('puts results beyond the ends in the end bins', () => {
    const stack = stackDots([0, 0.5, 1], lo, hi, 0.005);
    expect(stack.counts[0]).toBe(1);
    expect(stack.counts[59]).toBe(1);
    expect(d3.sum(stack.counts)).toBe(3);
  });
});

describe('the poll list and the size slider', () => {
  const result = (id: number): PollResult => ({ id, n: 100, p: 0.5, lo: 0.4, hi: 0.6 });
  it('keeps at most the cap, dropping the oldest', () => {
    const list: PollResult[] = [];
    for (let id = 1; id <= 450; id++) addPoll(list, result(id), 400);
    expect(list.length).toBe(400);
    expect(list[0]?.id).toBe(51);
    expect(list[399]?.id).toBe(450);
  });
  it('summarises results', () => {
    expect(summary([0.5])).toBeNull();
    expect(summary([0.4, 0.6])?.mean).toBeCloseTo(0.5, 12);
  });
  it('maps the slider onto 10 to 2,000 on a log scale', () => {
    expect(sampleSize(0)).toBe(10);
    expect(sampleSize(1)).toBe(2000);
    expect(sampleSize(sizePosition(100))).toBe(100);
    expect(sampleSize(sizePosition(1000))).toBe(1000);
    expect(sampleSize(sizePosition(400))).toBe(400);
  });
});
