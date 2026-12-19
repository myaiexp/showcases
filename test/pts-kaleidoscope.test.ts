// Kaleidoscope geometry: a point in the wedge has 2m images at one distance; the chamber stays round
import { Group, Num, Polygon, Pt } from 'pts';
import { describe, expect, it } from 'vitest';
import { Chamber, MAX_PIECES } from '../packages/pts/examples/kaleidoscope/chamber.ts';
import { classify, clipToWedge, inWedge, makeWedge, mirrorGroup, mirrorPoint, R, slotOf } from '../packages/pts/examples/kaleidoscope/kaleido-model.ts';

const disc = (x: number, y: number, r: number): Group =>
  Group.fromPtArray(Array.from({ length: 12 }, (_, i) => new Pt(x + Math.cos((i / 12) * Math.PI * 2) * r, y + Math.sin((i / 12) * Math.PI * 2) * r)));
const area = (g: Group): number => Math.abs(Polygon.area(g));

// Pts stores Pt components as Float32, so distances agree to about 1e-3
describe('mirroring a point from the wedge', () => {
  for (const m of [3, 4, 6, 8]) {
    it(`${m} mirrors give 2m images, equally far from the centre, one per wedge slot`, () => {
      const w = makeWedge(m);
      const p = new Pt(Math.cos(w.a0 + w.theta * 0.3) * 120, Math.sin(w.a0 + w.theta * 0.3) * 120);
      expect(inWedge(w, p)).toBe(true);
      const imgs = mirrorPoint(w, p);
      expect(imgs).toHaveLength(2 * m);
      for (const q of imgs) expect(Math.hypot(q.x - w.c.x, q.y - w.c.y)).toBeCloseTo(120, 3);
      expect(new Set(imgs.map((q) => slotOf(w, q))).size).toBe(2 * m);
    });
  }

  it('works about a centre that is not the origin', () => {
    const w = makeWedge(6, 0.2, new Pt(50, -30));
    const p = new Pt(50 + Math.cos(0.2 + 0.1) * 80, -30 + Math.sin(0.2 + 0.1) * 80);
    for (const q of mirrorPoint(w, p)) expect(Math.hypot(q.x - 50, q.y + 30)).toBeCloseTo(80, 3);
  });
});

describe('wedge clipping', () => {
  const w = makeWedge(6);
  const mid = w.a0 + w.theta / 2;

  it('classifies inside, straddling and outside pieces', () => {
    expect(classify(w, Math.cos(mid) * 120, Math.sin(mid) * 120, 8)).toBe('inside');
    expect(classify(w, Math.cos(w.a0) * 120, Math.sin(w.a0) * 120, 8)).toBe('straddle');
    expect(classify(w, -Math.cos(mid) * 120, -Math.sin(mid) * 120, 8)).toBe('outside');
  });

  it('cuts a piece on the edge to about half, inside the wedge', () => {
    const d = disc(Math.cos(w.a0) * 120, Math.sin(w.a0) * 120, 20);
    const parts = clipToWedge(w, d);
    expect(parts).toHaveLength(1);
    expect(area(parts[0]!)).toBeCloseTo(area(d) / 2, -1);
    for (const p of parts[0]!) expect(inWedge(w, p) || Math.abs(p.x) + Math.abs(p.y) < 1e-6).toBe(true);
  });

  it('leaves a piece wholly inside as it was', () => {
    const d = disc(Math.cos(mid) * 120, Math.sin(mid) * 120, 8);
    const parts = clipToWedge(w, d);
    expect(parts).toHaveLength(1);
    expect(area(parts[0]!)).toBeCloseTo(area(d), 1);
  });

  it('mirrors a group into 2m images of equal area', () => {
    const d = disc(Math.cos(mid) * 100, Math.sin(mid) * 100, 15);
    const imgs = mirrorGroup(w, d);
    expect(imgs).toHaveLength(12);
    for (const g of imgs) expect(Math.abs(area(g) - area(d))).toBeLessThan(area(d) * 1e-4);
  });
});

describe('the chamber', () => {
  it('keeps every piece inside the round cell while the tube turns', () => {
    Num.seed('kaleidoscope-test');
    const c = new Chamber(30, false);
    expect(c.pieces.length).toBeLessThanOrEqual(MAX_PIECES);
    for (let i = 0; i < 400; i++) {
      c.flick(i % 90 === 0 ? 3 : 0);
      c.step(16);
    }
    for (const pc of c.pieces) {
      for (const p of c.shape(pc)) expect(Math.hypot(p.x, p.y)).toBeLessThan(R + 4);
    }
  });

  it('never produces more cuts than pieces times the ring count', () => {
    Num.seed('kaleidoscope-test-2');
    const c = new Chamber(MAX_PIECES + 20, false);
    expect(c.pieces.length).toBe(MAX_PIECES);
    for (let i = 0; i < 60; i++) c.step(16);
    expect(c.cuts(makeWedge(4)).length).toBeLessThanOrEqual(MAX_PIECES * 2);
  });
});
