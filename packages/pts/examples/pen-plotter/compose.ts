// Composition: sheet layout, a seeded set of overlapping primitives, and their faces from Path.divide
import { Create, Group, Path, Polygon, Pt, Rectangle } from 'pts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where everything sits on the space: the desk, the paper, the drawing area and the title block. */
export interface Layout {
  w: number;
  h: number;
  sheet: Rect;
  art: Rect;
  block: Rect;
  /** Narrow sheets drop the ink legend from the title block. */
  compact: boolean;
}

/** One region of the arrangement: an outer ring followed by its holes. */
export interface Face {
  rings: Group[];
  area: number;
  cx: number;
  cy: number;
}

/** Overlay controls sit over the desk below the sheet; the sheet leaves room for them. */
export function layoutFor(w: number, h: number, preview: boolean): Layout {
  const pad = preview ? 10 : 18;
  const controls = preview ? 0 : w < 480 ? 158 : 98;
  const sheet: Rect = { x: pad, y: pad, w: Math.max(120, w - 2 * pad), h: Math.max(120, h - 2 * pad - controls) };
  const inner = preview ? 14 : 22;
  const blockH = preview ? 26 : sheet.w < 480 ? 34 : 42;
  const block: Rect = { x: sheet.x + inner, y: sheet.y + sheet.h - inner * 0.6 - blockH, w: sheet.w - 2 * inner, h: blockH };
  const art: Rect = { x: sheet.x + inner, y: sheet.y + inner, w: sheet.w - 2 * inner, h: block.y - sheet.y - inner - 8 };
  return { w, h, sheet, art, block, compact: sheet.w < 480 };
}

/** A small seeded generator, so a poster repeats without touching the page-wide Num.seed. */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How many primitives suit an area: enough overlaps to make faces, few enough to hatch cheaply. */
export function primitiveCount(art: Rect, preview: boolean): number {
  const n = Math.round(Math.sqrt(art.w * art.h) / 70) + 4;
  return Math.max(6, Math.min(preview ? 9 : 13, n));
}

function star(c: Pt, r: number, points: number, turn: number): Group {
  const ring = Create.radialPts(c, r, points * 2, turn);
  const g = new Group();
  ring.forEach((p, i) => {
    g.push(i % 2 ? c.$add(p.$subtract(c).multiply(0.45)) : p);
  });
  return g;
}

/** Overlapping circles, squares, triangles, polygons, stars and rotated bands, all inside `art`. */
export function primitives(seed: number, art: Rect, count: number): Group[] {
  const rand = rng(seed);
  const m = Math.min(art.w, art.h);
  const box = Rectangle.corners(Rectangle.from([art.x, art.y], art.w, art.h));
  const shapes: Group[] = [];
  for (let i = 0; i < count; i++) {
    const kind = i === 0 ? 0 : rand();
    const r = Math.min(m * (i === 0 ? 0.36 : 0.12 + rand() * 0.22), m / 2 - 2);
    const cx = art.x + r + rand() * Math.max(0, art.w - 2 * r);
    const cy = art.y + r + rand() * Math.max(0, art.h - 2 * r);
    const c = new Pt(cx, cy);
    const turn = rand() * Math.PI * 2;
    if (kind < 0.34) shapes.push(Polygon.fromCenter(c, r, Math.max(18, Math.min(56, Math.round(r / 2.5)))));
    else if (kind < 0.5) {
      const sq = Rectangle.corners(Rectangle.fromCenter(c, r * 1.7, r * (1 + rand() * 0.7)));
      shapes.push(sq.rotate2D(turn, c));
    } else if (kind < 0.65) shapes.push(Polygon.fromCenter(c, r * 1.15, 3).rotate2D(turn, c));
    else if (kind < 0.77) shapes.push(Polygon.fromCenter(c, r, 5 + Math.floor(rand() * 2)).rotate2D(turn, c));
    else if (kind < 0.87) shapes.push(star(c, r, 5 + Math.floor(rand() * 3), turn));
    else {
      // A band runs right across the sheet, so it is cut to the drawing area with Path.intersect.
      const band = Rectangle.corners(Rectangle.fromCenter(c, m * 2.4, r * (0.35 + rand() * 0.4))).rotate2D(turn, c);
      const cut = Path.intersect([band, box]);
      if (cut[0] && cut[0].length > 2) shapes.push(cut[0]);
    }
  }
  return shapes;
}

/** Splits the overlapping shapes into faces; slivers too small to hatch are dropped. */
export function carve(shapes: Group[], minArea = 36): Face[] {
  const faces: Face[] = [];
  for (const rings of Path.divide(shapes)) {
    const outer = rings[0];
    if (!outer || outer.length < 3) continue;
    let area = Polygon.area(outer);
    for (let i = 1; i < rings.length; i++) area -= Polygon.area(rings[i]!);
    if (area < minArea) continue;
    const c = Polygon.centroid(outer);
    faces.push({ rings, area, cx: c.x, cy: c.y });
  }
  return faces;
}

export function compose(seed: number, art: Rect, count: number): Face[] {
  return carve(primitives(seed, art, count));
}
