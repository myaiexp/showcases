// Jigsaw cut: seeded tab edges shared by neighbours, and piece outlines built from them
import paper from 'paper';

/** A small seeded random generator (mulberry32): the same seed always cuts the same puzzle. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type V = [number, number];
/** One anchor of an edge: absolute point, handles relative to it (Paper's own convention). */
interface Knot {
  p: V;
  i: V;
  o: V;
}
/** A shared edge, stored once, running from one grid corner to the next. */
type Edge = Knot[];

// The knob in edge units: t along the edge (0 to 1), h out of it (in cell sizes).
// Anchor, handle in (dt, dh), handle out (dt, dh). The neck narrows at 0.41 / 0.59,
// the head swells to 0.34 / 0.66 and tops out at 0.27.
const TAB: readonly [V, V, V][] = [
  [[0.41, 0.03], [-0.08, 0], [-0.01, 0.04]],
  [[0.34, 0.17], [0, -0.05], [0, 0.06]],
  [[0.5, 0.27], [-0.1, 0], [0.1, 0]],
  [[0.66, 0.17], [0, 0.06], [0, -0.05]],
  [[0.59, 0.03], [0.01, 0.04], [0.08, 0]],
];

function straight(a: V, b: V): Edge {
  return [
    { p: a, i: [0, 0], o: [0, 0] },
    { p: b, i: [0, 0], o: [0, 0] },
  ];
}

/** An interior edge from `a` to `b` with one knob, flipped in or out, its size and place jittered. */
function tabbed(a: V, b: V, size: number, rand: () => number): Edge {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const len = Math.hypot(ux, uy);
  const nx = -uy / len;
  const ny = ux / len;
  const flip = rand() < 0.5 ? -1 : 1;
  const width = 0.9 + rand() * 0.2;
  const centre = 0.5 + (rand() - 0.5) * 0.1;
  const tall = (0.85 + rand() * 0.25) * flip * size;
  const lean = (rand() - 0.5) * 0.06;
  const at = (t: number, h: number): V => {
    const tt = (t - 0.5) * width + centre;
    return [a[0] + ux * tt + nx * h * tall, a[1] + uy * tt + ny * h * tall];
  };
  const along = (dt: number, dh: number): V => [ux * dt * width + nx * dh * tall, uy * dt * width + ny * dh * tall];
  const edge: Edge = [{ p: a, i: [0, 0], o: [ux * 0.22, uy * 0.22] }];
  for (const [[t, h], hin, hout] of TAB) {
    // The lean tilts the head sideways a little, so no two knobs are quite alike.
    const lt = t + (h > 0.1 ? lean : 0);
    edge.push({ p: at(lt, h), i: along(hin[0], hin[1]), o: along(hout[0], hout[1]) });
  }
  edge.push({ p: b, i: [-ux * 0.22, -uy * 0.22], o: [0, 0] });
  return edge;
}

/** The same edge walked the other way: points reversed, handles swapped. */
function reversed(edge: Edge): Edge {
  return edge
    .slice()
    .reverse()
    .map((k) => ({ p: k.p, i: k.o, o: k.i }));
}

export interface Cut {
  rows: number;
  cols: number;
  cell: V;
  /** The segments of piece (row, col), clockwise, ready for `new Path({ segments, closed: true })`. */
  outline(row: number, col: number): paper.Segment[];
}

/**
 * Cuts a `w` x `h` picture into rows x cols pieces. Every interior edge is built once, so the
 * neighbour that walks it backwards gets exactly the same curve: pieces mate with no gap and
 * no boolean operation.
 */
export function makeCut(rows: number, cols: number, w: number, h: number, seed: number): Cut {
  const rand = rng(seed);
  const cw = w / cols;
  const ch = h / rows;
  const size = Math.min(cw, ch);
  const pt = (r: number, c: number): V => [c * cw, r * ch];
  // horiz[r][c]: the edge above cell (r, c), left to right. vert[r][c]: the edge left of it, top to bottom.
  const horiz: Edge[][] = [];
  for (let r = 0; r <= rows; r++) {
    horiz.push([]);
    for (let c = 0; c < cols; c++) {
      const border = r === 0 || r === rows;
      horiz[r]!.push(border ? straight(pt(r, c), pt(r, c + 1)) : tabbed(pt(r, c), pt(r, c + 1), size, rand));
    }
  }
  const vert: Edge[][] = [];
  for (let r = 0; r < rows; r++) {
    vert.push([]);
    for (let c = 0; c <= cols; c++) {
      const border = c === 0 || c === cols;
      vert[r]!.push(border ? straight(pt(r, c), pt(r + 1, c)) : tabbed(pt(r, c), pt(r + 1, c), size, rand));
    }
  }
  return {
    rows,
    cols,
    cell: [cw, ch],
    outline(r, c) {
      const sides = [horiz[r]![c]!, vert[r]![c + 1]!, reversed(horiz[r + 1]![c]!), reversed(vert[r]![c]!)];
      const knots: Knot[] = [];
      for (const side of sides) {
        side.forEach((k, n) => {
          const last = knots[knots.length - 1];
          // Each side starts where the last one ended: keep that anchor, take the new outgoing handle.
          if (n === 0 && last) last.o = k.o;
          else knots.push({ p: k.p, i: k.i, o: k.o });
        });
      }
      // The final anchor is the first one again.
      const end = knots.pop()!;
      knots[0]!.i = end.i;
      return knots.map(
        (k) => new paper.Segment(new paper.Point(k.p[0], k.p[1]), new paper.Point(k.i[0], k.i[1]), new paper.Point(k.o[0], k.o[1])),
      );
    },
  };
}
