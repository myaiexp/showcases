// Disk Map: hierarchy, partition and treemap layouts, and the marks visible at a zoom
import * as d3 from 'd3';
import { KINDS, type Kind } from './kinds.ts';
import type { DiskNode } from './tree.ts';

export type HNode = d3.HierarchyRectangularNode<DiskNode>;

/** How many rings (or levels of tiles) below the focus are drawn. */
export const RINGS = 3;
/** Arcs narrower than this (in radians, 0.2 degrees) are left out. */
export const MIN_ANGLE = (0.2 * Math.PI) / 180;

/** A shape's box. Sunburst: angles x0..x1, rings y0..y1 (ring 1 is the first below the focus). Treemap: pixels. */
export interface Geom {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface Mark {
  path: string;
  name: string;
  kind: Kind;
  dir: boolean;
  size: number;
  /** Levels below the focus. */
  rel: number;
  /** Treemap: this folder has a header band for its name. */
  band: boolean;
  geom: Geom;
}

export interface Analysis {
  root: HNode;
  byPath: Map<string, HNode>;
  /** The kind that makes up most of each folder's bytes (a file's own kind). */
  kinds: Map<string, Kind>;
}

const bySize = (a: d3.HierarchyNode<DiskNode>, b: d3.HierarchyNode<DiskNode>): number =>
  d3.descending(a.value ?? 0, b.value ?? 0);
const leafSize = (d: DiskNode): number => (d.children?.length ? 0 : d.size);

/** Lays the whole tree out as a partition: angle by size, one ring per level. */
export function analyze(tree: DiskNode): Analysis {
  const h = d3.hierarchy(tree).sum(leafSize).sort(bySize);
  const root = d3.partition<DiskNode>().size([2 * Math.PI, h.height + 1])(h);
  const byPath = new Map<string, HNode>();
  const kinds = new Map<string, Kind>();
  const tally = new Map<HNode, number[]>();
  root.eachAfter((n) => {
    byPath.set(n.data.path, n);
    const t: number[] = new Array<number>(KINDS.length).fill(0);
    if (n.children) {
      for (const c of n.children) c && tally.get(c)?.forEach((v, i) => (t[i] = (t[i] ?? 0) + v));
    } else {
      const i = KINDS.indexOf(n.data.kind ?? 'other');
      t[i] = n.data.size;
    }
    tally.set(n, t);
    kinds.set(n.data.path, KINDS[d3.maxIndex(t)] ?? 'other');
  });
  return { root, byPath, kinds };
}

const clamp = (v: number): number => Math.min(1, Math.max(0, v));

/** Where node `n` sits when `f` is the focus: the focus fills the circle, everything else scales with it. */
export function sunGeom(n: HNode, f: HNode): Geom {
  const span = f.x1 - f.x0 || 1;
  const k = 2 * Math.PI;
  return {
    x0: clamp((n.x0 - f.x0) / span) * k,
    x1: clamp((n.x1 - f.x0) / span) * k,
    y0: Math.max(0, n.y0 - f.depth),
    y1: Math.max(0, n.y1 - f.depth),
  };
}

function markOf(a: Analysis, n: { data: DiskNode }, rel: number, geom: Geom, band = false): Mark {
  const dir = n.data.children !== undefined;
  return {
    path: n.data.path,
    name: n.data.name,
    kind: dir ? (a.kinds.get(n.data.path) ?? 'other') : (n.data.kind ?? 'other'),
    dir,
    size: n.data.size,
    rel,
    band,
    geom,
  };
}

/** The arcs to draw with `focusPath` at the centre: at most RINGS deep, none too thin to see. */
export function sunMarks(a: Analysis, focusPath: string): Mark[] {
  const f = a.byPath.get(focusPath) ?? a.root;
  const span = f.x1 - f.x0;
  if (span <= 0) return [];
  const out: Mark[] = [];
  const walk = (n: HNode): void => {
    for (const c of n.children ?? []) {
      const rel = c.depth - f.depth;
      if (((c.x1 - c.x0) / span) * 2 * Math.PI < MIN_ANGLE) break; // sorted by size: the rest are thinner
      out.push(markOf(a, c, rel, sunGeom(c, f)));
      if (rel < RINGS) walk(c);
    }
  };
  walk(f);
  return out;
}

const MIN_TILE = 4;

/** The treemap tiles to draw for the focus folder, laid out in a `w` × `h` box. */
export function treeMarks(a: Analysis, focusPath: string, w: number, h: number): Mark[] {
  const f = a.byPath.get(focusPath) ?? a.root;
  const sub = d3.hierarchy(f.data).sum(leafSize).sort(bySize);
  const laid = d3
    .treemap<DiskNode>()
    .tile(d3.treemapSquarify)
    .size([w, h])
    .paddingInner(1.5)
    .paddingOuter(2)
    .paddingTop((n) => (n.depth === 1 ? 16 : n.depth === 2 ? 13 : 2))(sub);
  const out: Mark[] = [];
  const walk = (n: d3.HierarchyRectangularNode<DiskNode>): void => {
    for (const c of n.children ?? []) {
      if (c.x1 - c.x0 < MIN_TILE || c.y1 - c.y0 < MIN_TILE) continue;
      const band = c.depth < RINGS && c.children !== undefined && c.y1 - c.y0 > 26 && c.x1 - c.x0 > 40;
      out.push(markOf(a, c, c.depth, { x0: c.x0, x1: c.x1, y0: c.y0, y1: c.y1 }, band));
      if (c.depth < RINGS) walk(c);
    }
  };
  walk(laid);
  return out;
}
