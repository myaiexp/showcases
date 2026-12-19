// The poster's cells as a split tree: moving a split's ratio resizes cells but they always tile the sheet
import type { Rect } from './layout.ts';

export interface Leaf {
  leaf: true;
  /** Which word this cell holds; 0 is the biggest cell at the time the tree was built. */
  idx: number;
}

export interface Split {
  leaf: false;
  /** True when the split stacks a over b (a cut along y). */
  rows: boolean;
  /** Share of the side given to `a`, now and the one it moves from and to. */
  cur: number;
  from: number;
  to: number;
  a: Node;
  b: Node;
}

export type Node = Leaf | Split;

/** The least length of this subtree along an axis, so every leaf keeps `min` on both sides. */
function need(n: Node, rows: boolean, min: number): number {
  if (n.leaf) return min;
  const na = need(n.a, rows, min);
  const nb = need(n.b, rows, min);
  return n.rows === rows ? na + nb : Math.max(na, nb);
}

/** The ratio clamped so both halves keep room for their cells; centred when the side is too short for either. */
function fit(n: Split, len: number, r: number, min: number): number {
  const lo = need(n.a, n.rows, min) / len;
  const hi = 1 - need(n.b, n.rows, min) / len;
  return lo > hi ? 0.5 : Math.min(hi, Math.max(lo, r));
}

/** Writes each leaf's rect into `out[leaf.idx]`, with split ratios eased by `t` (0 at `from`, 1 at `to`). */
export function layoutTree(n: Node, r: Rect, t: number, min: number, out: Rect[]): void {
  if (n.leaf) {
    out[n.idx] = r;
    return;
  }
  const len = n.rows ? r.h : r.w;
  n.cur = fit(n, len, n.from + (n.to - n.from) * t, min);
  const cut = len * n.cur;
  if (n.rows) {
    layoutTree(n.a, { x: r.x, y: r.y, w: r.w, h: cut }, t, min, out);
    layoutTree(n.b, { x: r.x, y: r.y + cut, w: r.w, h: len - cut }, t, min, out);
  } else {
    layoutTree(n.a, { x: r.x, y: r.y, w: cut, h: r.h }, t, min, out);
    layoutTree(n.b, { x: r.x + cut, y: r.y, w: len - cut, h: r.h }, t, min, out);
  }
}

const countLeaves = (n: Node): number => (n.leaf ? 1 : countLeaves(n.a) + countLeaves(n.b));

/** Grows a tree of up to `count` leaves in `r`: each cut is across the longer side, and only where both halves fit. */
function grow(r: Rect, count: number, min: number, rnd: () => number): Node {
  const canCols = r.w >= 2 * min;
  const canRows = r.h >= 2 * min;
  if (count <= 1 || (!canCols && !canRows)) return { leaf: true, idx: 0 };
  const rows = canRows && (!canCols || (r.h > r.w ? rnd() < 0.8 : rnd() < 0.2));
  const na = Math.max(1, Math.min(count - 1, Math.round(count * (0.35 + rnd() * 0.3))));
  const len = rows ? r.h : r.w;
  const ratio = Math.min(1 - min / len, Math.max(min / len, na / count + (rnd() - 0.5) * 0.3));
  const cut = len * ratio;
  const ra = rows ? { ...r, h: cut } : { ...r, w: cut };
  const rb = rows ? { ...r, y: r.y + cut, h: len - cut } : { ...r, x: r.x + cut, w: len - cut };
  return { leaf: false, rows, cur: ratio, from: ratio, to: ratio, a: grow(ra, na, min, rnd), b: grow(rb, count - na, min, rnd) };
}

/** A fresh tree with word indices dealt out by cell area, biggest cell first. */
export function buildTree(sheet: Rect, count: number, min: number, rnd: () => number): Node {
  const root = grow(sheet, count, min, rnd);
  const rects: Rect[] = [];
  const leaves: Leaf[] = [];
  const number = (n: Node): void => {
    if (n.leaf) {
      n.idx = leaves.length;
      leaves.push(n);
    } else {
      number(n.a);
      number(n.b);
    }
  };
  number(root);
  layoutTree(root, sheet, 1, min, rects);
  const order = leaves.map((l) => l.idx).sort((i, j) => rects[j]!.w * rects[j]!.h - rects[i]!.w * rects[i]!.h || i - j);
  leaves.forEach((l) => (l.idx = order.indexOf(l.idx)));
  return root;
}

/** Moves every split to a new nearby ratio: the next bar's arrangement, same cells. */
export function retarget(n: Node, rnd: () => number): void {
  if (n.leaf) return;
  n.from = n.cur;
  n.to = Math.min(0.72, Math.max(0.28, n.cur + (rnd() - 0.5) * 0.5));
  retarget(n.a, rnd);
  retarget(n.b, rnd);
}

export { countLeaves };
