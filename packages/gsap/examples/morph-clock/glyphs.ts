// Morph Clock: digits 0-9 as single strokes of 12 cubic Bezier segments each
// A digit is a list of anchors in a 60 x 100 box. [x, y] is a smooth anchor (Catmull-Rom handles),
// [x, y, 1] a corner. Every digit is then subdivided to the same segment count, so MorphSVG
// pairs point with point and a morph is a plain interpolation with no points invented mid-flight.

export const GLYPH_W = 60;
export const GLYPH_H = 100;
export const SEGMENTS = 12;

type Anchor = readonly [number, number, number?];
type Pt = readonly [number, number];
type Cubic = [Pt, Pt, Pt, Pt];

const SIX: Anchor[] = [
  [47, 12], [30, 4], [14, 24], [8, 60], [12, 84], [30, 96],
  [48, 84], [52, 66], [44, 50], [28, 45], [11, 58],
];

const ANCHORS: Anchor[][] = [
  // 0: a tall oval, drawn from the top and closed on itself
  [[30, 4], [48, 16], [52, 50], [48, 84], [30, 96], [12, 84], [8, 50], [12, 16], [30, 4]],
  // 1: a flag and a stem
  [[14, 26], [32, 6, 1], [32, 94]],
  // 2: a hooked shoulder, a diagonal and a base
  [[9, 27], [22, 8], [41, 8], [52, 25], [44, 47], [8, 94, 1], [53, 94]],
  // 3: two bowls meeting at a cusp
  [[10, 18], [22, 6], [40, 6], [50, 20], [42, 40], [24, 50, 1], [44, 58], [53, 76], [44, 92], [28, 96], [9, 86]],
  // 4: a stem, a diagonal and a crossbar
  [[40, 94], [40, 6, 1], [5, 68, 1], [55, 68, 1]],
  // 5: a flag, a spine and a belly
  [[50, 7], [16, 7, 1], [12, 48, 1], [28, 40], [46, 48], [52, 68], [44, 88], [27, 96], [9, 88]],
  // 6: a sweep and a loop
  SIX,
  // 7: a bar and a gently bowed diagonal
  [[8, 8], [52, 8, 1], [34, 52], [22, 94]],
  // 8: two stacked loops crossing in the middle
  [
    [30, 50], [46, 36], [44, 16], [30, 5], [16, 16], [14, 36], [30, 50],
    [52, 66], [48, 86], [30, 96], [12, 86], [8, 66], [30, 50],
  ],
  // 9: the six turned half a revolution
  SIX.map(([x, y]) => [GLYPH_W - x, GLYPH_H - y] as Anchor),
];

const lerp = (a: readonly (number | undefined)[], b: readonly (number | undefined)[], t: number): Pt => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t];

/** Anchors to cubic segments: Catmull-Rom handles at smooth anchors, thirds along the chord at corners. */
function toCubics(a: Anchor[]): Cubic[] {
  const closed = a[0]![0] === a[a.length - 1]![0] && a[0]![1] === a[a.length - 1]![1];
  const n = a.length;
  const at = (i: number): Anchor => {
    if (closed) return a[(((i % (n - 1)) + (n - 1)) % (n - 1))]!;
    return a[Math.max(0, Math.min(n - 1, i))]!;
  };
  const out: Cubic[] = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: Pt = p1[2] ? lerp(p1, p2, 1 / 3) : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = p2[2] ? lerp(p2, p1, 1 / 3) : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    out.push([[p1[0], p1[1]], c1, c2, [p2[0], p2[1]]]);
  }
  return out;
}

const size = (c: Cubic): number => Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) + Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) + Math.hypot(c[3][0] - c[2][0], c[3][1] - c[2][1]);

/** Splits the longest segments in half (de Casteljau) until there are `count`; the shape does not change. */
function subdivide(cubics: Cubic[], count: number): Cubic[] {
  const list = cubics.slice();
  while (list.length < count) {
    let at = 0;
    for (let i = 1; i < list.length; i++) if (size(list[i]!) > size(list[at]!)) at = i;
    const [p0, p1, p2, p3] = list[at]!;
    const a = lerp(p0, p1, 0.5), b = lerp(p1, p2, 0.5), c = lerp(p2, p3, 0.5);
    const d = lerp(a, b, 0.5), e = lerp(b, c, 0.5), m = lerp(d, e, 0.5);
    list.splice(at, 1, [p0, a, d, m], [m, e, c, p3]);
  }
  return list;
}

const f = (n: number): string => String(Math.round(n * 100) / 100);

function toPath(cubics: Cubic[]): string {
  let d = `M${f(cubics[0]![0][0])},${f(cubics[0]![0][1])}`;
  for (const [, c1, c2, p] of cubics) d += `C${f(c1[0])},${f(c1[1])},${f(c2[0])},${f(c2[1])},${f(p[0])},${f(p[1])}`;
  return d;
}

/** Path data for digits 0 to 9, all with the same structure. */
export const GLYPHS: string[] = ANCHORS.map((a) => toPath(subdivide(toCubics(a), SEGMENTS)));
