// Fracture geometry (no DOM): crack sites, Voronoi cells, cutting a shard to them
import { Bound, Create, Geom, Group, Num, Path, Polygon, Pt } from 'pts';

/** A rectangular bound as two corner Pts, the form `Create.sampling` and `voronoi` both take. */
export function rectBound(x: number, y: number, w: number, h: number): Bound {
  // a plain Group of two Pts has no size, which Create.sampling needs: Bound.fromGroup adds it
  return Bound.fromGroup(Group.fromArray([[x, y], [x + w, y + h]]));
}

/**
 * Sites for one impact: the impact itself, rings at growing radii (each with more points than the
 * last, jittered so the cracks look torn rather than drawn), then sparse Poisson-disk points
 * further out that give the big loose panes. `u` is the pane's scale; `rings` and `cap` drop in a card.
 */
export function crackSites(impact: Pt, bound: Bound, u: number, rings = 6, cap = 110): Pt[] {
  const sites: Pt[] = [new Pt(impact)];
  // the outermost ring always lands near half a pane width, however many rings there are
  const growth = Math.pow(8, 1 / Math.max(1, rings - 1));
  let outer = 0;
  for (let k = 0; k < rings; k++) {
    const r = u * 0.06 * Math.pow(growth, k);
    const ring = Create.radialPts(impact, r, 6 + k * 2, Num.randomRange(0, Math.PI * 2));
    for (const p of ring) {
      const j = r * Num.randomRange(0.78, 1.22);
      sites.push(p.$subtract(impact).unit().multiply(j).add(impact));
    }
    outer = r;
  }
  // the sampling radius is coarse on purpose: cells out here should stay large
  for (const p of Create.sampling(bound, u * 0.24)) {
    if (p.$subtract(impact).magnitude() > outer * 1.05) sites.push(new Pt(p));
  }
  const inside = sites.filter((p) => p.x >= bound[0]!.x && p.x <= bound[1]!.x && p.y >= bound[0]!.y && p.y <= bound[1]!.y);
  return inside.slice(0, cap);
}

/** The Voronoi cells of the sites, clipped to the pane. Cells are fresh Groups, safe to keep. */
export function crackCells(sites: Pt[], bound: Bound): Group[] {
  if (sites.length < 3) return [];
  const mesh = Create.delaunay(sites);
  mesh.delaunay(); // voronoi() reads the mesh this builds
  return mesh.voronoi(bound).filter((c) => c.length >= 3).map((c) => Group.fromPtArray(c.map((p) => new Pt(p))));
}

/** Drops points that sit on top of their neighbour: a zero-length edge breaks Body collisions. */
export function cleanRing(ring: Group, eps = 0.05): Group {
  const out = new Group();
  for (const p of ring) {
    const last = out[out.length - 1];
    if (!last || Math.abs(p.x - last.x) > eps || Math.abs(p.y - last.y) > eps) out.push(new Pt(p));
  }
  while (out.length > 1 && Math.abs(out[0]!.x - out[out.length - 1]!.x) <= eps && Math.abs(out[0]!.y - out[out.length - 1]!.y) <= eps) out.pop();
  return out;
}

const overlaps = (a: Group, b: Group): boolean => a[0]!.x <= b[1]!.x && b[0]!.x <= a[1]!.x && a[0]!.y <= b[1]!.y && b[0]!.y <= a[1]!.y;

/** The cells whose box touches the shard's, nearest `from` first so the work can run outward from a blow. */
export function cellsTouching(shard: Group, cells: Group[], from?: Pt): Group[] {
  const box = Geom.boundingBox(shard);
  const hit = cells.filter((cell) => overlaps(box, Geom.boundingBox(cell)));
  if (!from) return hit;
  const away = (cell: Group): number => Polygon.centroid(cell).$subtract(from).magnitude();
  return hit.map((cell) => ({ cell, d: away(cell) })).sort((p, q) => p.d - q.d).map((e) => e.cell);
}

/**
 * One cell's cut of a shard: `Path.intersect([shard, cell])`. Both are convex, so the result is one
 * convex ring; a sliver under `minArea` is dropped.
 */
export function cutOne(shard: Group, cell: Group, minArea = 0.8): Group[] {
  const out: Group[] = [];
  for (const ring of Path.intersect([shard, cell])) {
    const clean = cleanRing(ring);
    if (clean.length >= 3 && Polygon.area(clean) >= minArea) out.push(clean);
  }
  return out;
}

/** Cuts a shard along every cell that touches it, all at once. */
export function cutShard(shard: Group, cells: Group[], minArea = 0.8): Group[] {
  return cellsTouching(shard, cells).flatMap((cell) => cutOne(shard, cell, minArea));
}

/** Shortest distance from a point to a polygon's outline, or 0 when the point is inside it. */
export function distanceTo(shard: Group, p: Pt): number {
  if (Polygon.hasIntersectPoint(shard, p)) return 0;
  let best = Infinity;
  for (let i = 0; i < shard.length; i++) {
    const a = shard[i]!;
    const b = shard[(i + 1) % shard.length]!;
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const len2 = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / len2));
    best = Math.min(best, Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t)));
  }
  return best;
}

/** Chance that a piece whose centroid is `d` from the impact breaks loose: 1 at the centre, 0 at `radius`. */
export function breakChance(d: number, radius: number): number {
  if (d >= radius) return 0;
  return 1 - Math.pow(d / radius, 1.5);
}

/** A slanted strip of the pane that catches the light: its outline and the line it is measured on. */
export interface Band {
  outline: Group;
  /** Unit normal of the strip's long edges, and the strip centre and half width along it. */
  n: Pt;
  c: number;
  hw: number;
}

/** A band leaning like "/" across the pane box, `at` and `width` as fractions of the pane width. */
export function makeBand(x: number, y: number, w: number, h: number, at: number, width: number): Band {
  const lean = h * 0.4;
  const x0 = x + w * at;
  const bw = w * width;
  const outline = Group.fromArray([[x0 + lean, y], [x0 + lean + bw, y], [x0 - lean + bw, y + h], [x0 - lean, y + h]]);
  const dir = new Pt(-2 * lean, h).unit();
  const n = new Pt(dir.y, -dir.x);
  const c = n.dot(new Pt(x0 + bw / 2, y + h / 2));
  return { outline, n, c, hw: (bw / 2) * Math.abs(n.x) };
}

/** The part of a shard inside the band: all, none, or a boolean cut when the band's edge crosses it. */
export function sheenOf(shard: Group, band: Band): Group[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of shard) {
    const s = band.n.dot(p) - band.c;
    lo = Math.min(lo, s);
    hi = Math.max(hi, s);
  }
  if (lo > band.hw || hi < -band.hw) return [];
  if (lo >= -band.hw && hi <= band.hw) return [shard];
  return Path.intersect([shard, band.outline]).map((r) => cleanRing(r)).filter((r) => r.length >= 3);
}
