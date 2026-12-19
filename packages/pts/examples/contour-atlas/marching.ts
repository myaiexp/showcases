// Marching squares on a Field: isoline segments joined into open and closed polylines by their shared edge points

import type { Field } from './heightfield.ts';

export interface Polyline {
  /** Node coordinates, x then y per point. A closed ring does not repeat its first point. */
  xy: number[];
  closed: boolean;
}

/** Reusable link tables, so a recompute of every level allocates them once. */
export interface Workspace {
  /** Each edge point has at most two neighbours along a contour: -1 means none. */
  a: Int32Array;
  b: Int32Array;
  seen: Uint8Array;
}

export function workspaceFor(f: Field): Workspace {
  // edge ids: horizontal edge at node k is k, vertical edge at node k is n + k
  const n = f.cols * f.rows * 2;
  return { a: new Int32Array(n), b: new Int32Array(n), seen: new Uint8Array(n) };
}

/** The contour at `level`: points where the field crosses it, joined end to end. Inside means value >= level. */
export function isolines(f: Field, level: number, ws: Workspace = workspaceFor(f)): Polyline[] {
  const { cols, rows, data } = f;
  const n = cols * rows;
  ws.a.fill(-1);
  ws.b.fill(-1);
  ws.seen.fill(0);
  const link = (p: number, q: number): void => {
    if (ws.a[p]! < 0) ws.a[p] = q;
    else ws.b[p] = q;
    if (ws.a[q]! < 0) ws.a[q] = p;
    else ws.b[q] = p;
  };
  const used: number[] = [];

  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const k = j * cols + i;
      const tl = data[k]!;
      const tr = data[k + 1]!;
      const br = data[k + cols + 1]!;
      const bl = data[k + cols]!;
      const c = (tl >= level ? 1 : 0) | (tr >= level ? 2 : 0) | (br >= level ? 4 : 0) | (bl >= level ? 8 : 0);
      if (c === 0 || c === 15) continue;
      const T = k; // top edge, between (i,j) and (i+1,j)
      const B = k + cols;
      const L = n + k; // left edge, between (i,j) and (i,j+1)
      const R = n + k + 1;
      // The saddle cases are resolved by the cell's mean: a high centre joins the high corners.
      const high = (tl + tr + br + bl) / 4 >= level;
      switch (c) {
        case 1: case 14: link(T, L); break;
        case 2: case 13: link(T, R); break;
        case 3: case 12: link(L, R); break;
        case 4: case 11: link(R, B); break;
        case 6: case 9: link(T, B); break;
        case 7: case 8: link(L, B); break;
        case 5:
          if (high) { link(T, R); link(L, B); } else { link(T, L); link(R, B); }
          break;
        default: // 10
          if (high) { link(T, L); link(R, B); } else { link(T, R); link(L, B); }
      }
      for (const e of [T, B, L, R]) if (ws.a[e]! >= 0 && !ws.seen[e]) { ws.seen[e] = 2; used.push(e); }
    }
  }

  // Where along its edge an id sits: linear interpolation of the two corner values.
  const point = (id: number, out: number[]): void => {
    const vertical = id >= n;
    const k = vertical ? id - n : id;
    const v0 = data[k]!;
    const v1 = data[vertical ? k + cols : k + 1]!;
    const t = (level - v0) / (v1 - v0);
    const i = k % cols;
    const j = (k - i) / cols;
    out.push(vertical ? i : i + t, vertical ? j + t : j);
  };

  const lines: Polyline[] = [];
  const walk = (start: number, closed: boolean): void => {
    const xy: number[] = [];
    let prev = -1;
    let cur = start;
    while (cur >= 0 && ws.seen[cur] === 2) {
      ws.seen[cur] = 1;
      point(cur, xy);
      const next = ws.a[cur]! !== prev && ws.a[cur]! >= 0 ? ws.a[cur]! : ws.b[cur]!;
      prev = cur;
      cur = next === prev ? -1 : next;
    }
    if (xy.length >= 4) lines.push({ xy, closed });
  };
  // Open chains first, from an end (one neighbour); what is left are closed rings.
  for (const e of used) if (ws.seen[e] === 2 && ws.b[e]! < 0) walk(e, false);
  for (const e of used) if (ws.seen[e] === 2) walk(e, true);
  return lines;
}
