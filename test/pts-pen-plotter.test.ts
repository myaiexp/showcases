// Pen plotter: hatching never leaves a face or enters a hole, even through a vertex; composition and plan hold together
import { Group, Polygon, Pt } from 'pts';
import { describe, expect, it } from 'vitest';
import { carve, compose, layoutFor, primitives } from '../packages/pts/examples/pen-plotter/compose.ts';
import { hatch, inside, segLength } from '../packages/pts/examples/pen-plotter/hatch.ts';
import { inkDots } from '../packages/pts/examples/pen-plotter/sheet.ts';
import { createPoster, cycleFace, faceAt, penAt, type Poster } from '../packages/pts/examples/pen-plotter/plan.ts';

const square = (a: number, b: number): Group => Group.fromArray([new Pt(a, a), new Pt(b, a), new Pt(b, b), new Pt(a, b)]);
const rings = [square(0, 100), square(30, 70)];

function check(angle: number, spacing: number, phase: number): void {
  const segs = hatch(rings, angle, spacing, phase);
  expect(segs.length).toBeGreaterThan(0);
  for (const [x1, y1, x2, y2] of segs) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    // The midpoint is in the square and out of the hole; both ends sit on or inside the square.
    expect(mx > 0 && mx < 100 && my > 0 && my < 100).toBe(true);
    expect(mx > 30 && mx < 70 && my > 30 && my < 70).toBe(false);
    for (const [x, y] of [[x1, y1], [x2, y2]] as const) expect(x >= -0.01 && x <= 100.01 && y >= -0.01 && y <= 100.01).toBe(true);
    // No stretch of a segment crosses the hole: sample along it.
    for (let k = 1; k < 20; k++) {
      const x = x1 + ((x2 - x1) * k) / 20;
      const y = y1 + ((y2 - y1) * k) / 20;
      expect(x > 30.5 && x < 69.5 && y > 30.5 && y < 69.5).toBe(false);
    }
  }
}

describe('hatching a square with a square hole', () => {
  it('stays in the square and out of the hole', () => check(0.3, 7, 0));
  it('survives lines through vertices: horizontal lines on the hole and square edges', () => check(0, 10, 0));
  it('survives lines through vertices: diagonal lines through the corners', () => check(Math.PI / 4, Math.SQRT2 * 10, 0));
  it('survives vertical lines on every edge', () => check(Math.PI / 2, 10, 0));

  it('covers the face: line length is about area over spacing', () => {
    const spacing = 4;
    const total = hatch(rings, 0.5, spacing, 1.3).reduce((n, s) => n + segLength(s), 0);
    const area = Polygon.area(rings[0]!) - Polygon.area(rings[1]!);
    expect(Math.abs(total - area / spacing) / (area / spacing)).toBeLessThan(0.06);
  });

  it('knows inside from hole with the even-odd test', () => {
    expect(inside(rings, 10, 10)).toBe(true);
    expect(inside(rings, 50, 50)).toBe(false);
    expect(inside(rings, 150, 50)).toBe(false);
  });
});

describe('composition', () => {
  const lay = layoutFor(560, 320, true);

  it('gives the same faces for the same seed, and different ones for another', () => {
    const a = compose(5, lay.art, 9);
    const b = compose(5, lay.art, 9);
    const c = compose(6, lay.art, 9);
    expect(a.map((f) => Math.round(f.area))).toEqual(b.map((f) => Math.round(f.area)));
    expect(a.map((f) => Math.round(f.area))).not.toEqual(c.map((f) => Math.round(f.area)));
  });

  it('splits overlapping shapes into faces that stay inside the drawing area', () => {
    const shapes = primitives(9, lay.art, 9);
    const faces = carve(shapes);
    expect(faces.length).toBeGreaterThan(shapes.length);
    for (const f of faces) for (const p of f.rings[0]!) expect(p.x >= lay.art.x - 0.5 && p.x <= lay.art.x + lay.art.w + 0.5 && p.y >= lay.art.y - 0.5 && p.y <= lay.art.y + lay.art.h + 0.5).toBe(true);
  });

  it('lays out inside every size the piece meets', () => {
    for (const [w, h, preview] of [[340, 320, true], [390, 640, false], [560, 320, true], [1200, 720, false]] as const) {
      const l = layoutFor(w, h, preview);
      expect(l.art.w).toBeGreaterThan(100);
      expect(l.art.h).toBeGreaterThan(60);
      expect(l.art.y + l.art.h).toBeLessThan(l.block.y);
      expect(l.sheet.y + l.sheet.h).toBeLessThanOrEqual(h);
    }
  });
});

describe('plot plan', () => {
  const lay = layoutFor(1200, 720, false);

  it('keeps every hatch segment inside its face and under the cap', () => {
    for (const seed of [1, 2, 3, 4]) {
      const p = createPoster(seed, lay.art, false);
      let n = 0;
      for (const strokes of p.per) {
        for (const s of strokes) {
          if (s.xy.length !== 4) continue;
          n++;
          expect(inside(p.faces[s.face]!.rings, (s.xy[0]! + s.xy[2]!) / 2, (s.xy[1]! + s.xy[3]!) / 2)).toBe(true);
        }
      }
      expect(n).toBeLessThanOrEqual(p.cap);
    }
  });

  it('walks the pen from the first stroke to the last, drawing at the end of each stroke', () => {
    const p = createPoster(3, lay.art, false);
    const { plan } = p;
    expect(penAt(plan, 0).done).toBe(0);
    expect(penAt(plan, plan.total).done).toBe(plan.strokes.length);
    const mid = Math.floor(plan.strokes.length / 2);
    const s = plan.strokes[mid]!;
    const pen = penAt(plan, plan.t1[mid]! - 1e-6);
    expect(pen.down).toBe(true);
    expect(Math.hypot(pen.x - s.xy[s.xy.length - 2]!, pen.y - s.xy[s.xy.length - 1]!)).toBeLessThan(0.1);
  });

  it('finds the face under a tap, and not the face a hole belongs to', () => {
    const faces = carve([Polygon.fromCenter([100, 100], 80, 40), Polygon.fromCenter([100, 100], 30, 24)]);
    expect(faces.length).toBe(2);
    const ringed = faces.findIndex((f) => f.rings.length === 2);
    const disc = 1 - ringed;
    const stub = { faces } as Poster;
    expect(faceAt(stub, 100, 100)).toBe(disc);
    expect(faceAt(stub, 100, 40)).toBe(ringed);
    expect(faceAt(stub, 5, 5)).toBe(-1);
  });

  it('replots a tapped face: it changes its hatch and moves to the end of the plot', () => {
    const p = createPoster(3, lay.art, false);
    const f = p.faces.findIndex((x, i) => x.area > 2000 && p.order.indexOf(i) < p.order.length - 1);
    const before = p.styles[f]!.mode;
    const rewind = cycleFace(p, f);
    expect(p.styles[f]!.mode).not.toBe(before);
    expect(p.order[p.order.length - 1]).toBe(f);
    expect(p.plan.strokes[p.plan.strokes.length - 1]!.face).toBe(f);
    expect(rewind).toBeGreaterThan(0);
    expect(rewind).toBeLessThan(p.plan.total);
  });
});

it('the narrow title block keeps the ink dots clear of the plate number and the stroke count', () => {
  // The monospaced face is 0.6 em wide per character; a dot has a 4 px radius.
  const char = 9 * 0.6;
  for (const width of [220, 252, 278, 400]) {
    for (const count of ['0 / 7 strokes', '773 / 773 strokes', '1234 / 1234 strokes']) {
      const xs = inkDots(width, 9, count);
      expect(xs).toHaveLength(3);
      expect(xs[0]! - 4).toBeGreaterThan('PLATE 0011'.length * char);
      expect(xs[2]! + 4).toBeLessThan(width - count.length * char);
    }
  }
});
