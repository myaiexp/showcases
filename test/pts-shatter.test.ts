// Shatter's fracture geometry: cutting a shard keeps its area and stays inside it
import { Group, Num, Polygon, Pt } from 'pts';
import { describe, expect, it } from 'vitest';
import { breakChance, crackCells, crackSites, cutShard, distanceTo, makeBand, rectBound, sheenOf } from '../packages/pts/examples/shatter/fracture-model.ts';

const square = (x: number, y: number, s: number): Group => Group.fromArray([[x, y], [x + s, y], [x + s, y + s], [x, y + s]]);
const total = (gs: Group[]): number => gs.reduce((sum, g) => sum + Math.abs(Polygon.area(g)), 0);

describe('fracturing a square shard', () => {
  const bound = rectBound(0, 0, 200, 300);
  const shard = square(40, 60, 100);

  it('pieces cover the shard: their areas sum to its area', () => {
    Num.seed('shatter-test');
    const cells = crackCells(crackSites(new Pt(90, 110), bound, 200), bound);
    const pieces = cutShard(shard, cells);
    expect(pieces.length).toBeGreaterThan(8);
    expect(total(pieces)).toBeCloseTo(Math.abs(Polygon.area(shard)), -1);
    expect(Math.abs(total(pieces) - 10000)).toBeLessThan(10000 * 0.005);
  });

  it('every piece lies inside the shard', () => {
    Num.seed('shatter-test-2');
    const cells = crackCells(crackSites(new Pt(120, 90), bound, 200, 5), bound);
    for (const piece of cutShard(shard, cells)) {
      expect(piece.length).toBeGreaterThanOrEqual(3);
      for (const p of piece) {
        expect(p[0]).toBeGreaterThanOrEqual(40 - 0.01);
        expect(p[0]).toBeLessThanOrEqual(140 + 0.01);
        expect(p[1]).toBeGreaterThanOrEqual(60 - 0.01);
        expect(p[1]).toBeLessThanOrEqual(160 + 0.01);
      }
    }
  });

  it('a second fracture of the pieces still covers the shard', () => {
    Num.seed('shatter-test-3');
    const first = cutShard(shard, crackCells(crackSites(new Pt(70, 100), bound, 200, 4), bound));
    const again = first.flatMap((p) => cutShard(p, crackCells(crackSites(new Pt(80, 110), bound, 200, 4), bound)));
    expect(Math.abs(total(again) - 10000)).toBeLessThan(10000 * 0.01);
  });
});

describe('crack helpers', () => {
  it('keeps every site inside the pane and under the cap', () => {
    const bound = rectBound(0, 0, 150, 260);
    const sites = crackSites(new Pt(75, 130), bound, 150, 6, 60);
    expect(sites.length).toBeLessThanOrEqual(60);
    for (const p of sites) expect(p.x >= 0 && p.x <= 150 && p.y >= 0 && p.y <= 260).toBe(true);
  });

  it('measures the distance to a shard and the chance of breaking loose', () => {
    const s = square(0, 0, 10);
    expect(distanceTo(s, new Pt(5, 5))).toBe(0);
    expect(distanceTo(s, new Pt(13, 5))).toBeCloseTo(3, 4);
    expect(breakChance(0, 50)).toBe(1);
    expect(breakChance(50, 50)).toBe(0);
    expect(breakChance(10, 50)).toBeGreaterThan(breakChance(40, 50));
  });

  it('the sheen of a shard is all, none or a cut of it', () => {
    const band = makeBand(0, 0, 200, 300, 0.4, 0.2);
    const whole = band.outline;
    expect(sheenOf(square(500, 500, 10), band)).toEqual([]);
    const cut = sheenOf(square(60, 100, 120), band);
    expect(total(cut)).toBeGreaterThan(0);
    expect(total(cut)).toBeLessThan(120 * 120);
    expect(whole.length).toBe(4);
  });
});
