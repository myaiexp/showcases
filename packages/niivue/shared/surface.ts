// Surface nets: a triangle mesh of the boundary where a 3D field crosses a level
//
// One vertex per grid cell the boundary passes through (the mean of its edge crossings), and one
// quad per grid edge the boundary cuts, joining the four cells around that edge.

export interface Surface {
  /** Vertex positions, xyz per vertex, in the units `toMM` returns. */
  pts: Float32Array;
  /** Triangles, three vertex indices each, counter-clockwise seen from outside (above `level` is inside). */
  tris: Uint32Array;
}

const CORNERS = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
] as const;
const EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
] as const;

export function surfaceNets(
  field: Float32Array,
  dims: [number, number, number],
  level: number,
  toMM: (i: number, j: number, k: number) => [number, number, number],
): Surface {
  const [nx, ny, nz] = dims;
  const at = (i: number, j: number, k: number): number => field[i + nx * (j + ny * k)]!;
  const cell = new Int32Array(nx * ny * nz).fill(-1);
  const pts: number[] = [];
  const v = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          const [di, dj, dk] = CORNERS[c]!;
          v[c] = at(i + di, j + dj, k + dk) - level;
          if (v[c]! > 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let n = 0;
        for (const [a, b] of EDGES) {
          if (v[a]! > 0 === v[b]! > 0) continue;
          const t = v[a]! / (v[a]! - v[b]!);
          const [ai, aj, ak] = CORNERS[a]!;
          const [bi, bj, bk] = CORNERS[b]!;
          sx += ai + t * (bi - ai);
          sy += aj + t * (bj - aj);
          sz += ak + t * (bk - ak);
          n++;
        }
        cell[i + nx * (j + ny * k)] = pts.length / 3;
        pts.push(...toMM(i + sx / n, j + sy / n, k + sz / n));
      }

  const tris: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, out: [number, number, number]): void => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    // Keep the winding whose normal points from inside to outside.
    const p = (q: number, e: number): number => pts[q * 3 + e]!;
    const u = [p(b, 0) - p(a, 0), p(b, 1) - p(a, 1), p(b, 2) - p(a, 2)];
    const w = [p(c, 0) - p(a, 0), p(c, 1) - p(a, 1), p(c, 2) - p(a, 2)];
    const nrm = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    if (nrm[0]! * out[0] + nrm[1]! * out[1] + nrm[2]! * out[2] >= 0) tris.push(a, b, c, a, c, d);
    else tris.push(a, c, b, a, d, c);
  };
  const id = (i: number, j: number, k: number): number => cell[i + nx * (j + ny * k)]!;
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const here = at(i, j, k) > level;
        const sign = here ? 1 : -1;
        // Direction of increasing index, in millimetres, so a flipped affine still winds outwards.
        const axis = (di: number, dj: number, dk: number): [number, number, number] => {
          const a = toMM(i, j, k);
          const b = toMM(i + di, j + dj, k + dk);
          return [(b[0] - a[0]) * sign, (b[1] - a[1]) * sign, (b[2] - a[2]) * sign];
        };
        if (here !== at(i + 1, j, k) > level)
          quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), axis(1, 0, 0));
        if (here !== at(i, j + 1, k) > level)
          quad(id(i - 1, j, k - 1), id(i, j, k - 1), id(i, j, k), id(i - 1, j, k), axis(0, 1, 0));
        if (here !== at(i, j, k + 1) > level)
          quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), axis(0, 0, 1));
      }
  return { pts: new Float32Array(pts), tris: new Uint32Array(tris) };
}

/** Convexity per vertex: how far it sits out from its neighbours' mean, along the outward normal. */
export function convexity(s: Surface): Float32Array {
  const n = s.pts.length / 3;
  const sum = new Float64Array(n * 3);
  const cnt = new Uint32Array(n);
  const nrm = new Float64Array(n * 3);
  for (let t = 0; t < s.tris.length; t += 3) {
    const [a, b, c] = [s.tris[t]!, s.tris[t + 1]!, s.tris[t + 2]!];
    const P = (q: number, e: number): number => s.pts[q * 3 + e]!;
    const u = [P(b, 0) - P(a, 0), P(b, 1) - P(a, 1), P(b, 2) - P(a, 2)];
    const w = [P(c, 0) - P(a, 0), P(c, 1) - P(a, 1), P(c, 2) - P(a, 2)];
    const f = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    for (const [x, y] of [[a, b], [b, c], [c, a]] as const) {
      for (let e = 0; e < 3; e++) {
        sum[x * 3 + e]! += P(y, e);
        sum[y * 3 + e]! += P(x, e);
        nrm[x * 3 + e]! += f[e]!;
      }
      cnt[x]!++;
      cnt[y]!++;
    }
  }
  const out = new Float32Array(n);
  for (let q = 0; q < n; q++) {
    if (!cnt[q]) continue;
    const l = Math.hypot(nrm[q * 3]!, nrm[q * 3 + 1]!, nrm[q * 3 + 2]!) || 1;
    let d = 0;
    for (let e = 0; e < 3; e++) d += (s.pts[q * 3 + e]! - sum[q * 3 + e]! / cnt[q]!) * (nrm[q * 3 + e]! / l);
    out[q] = d;
  }
  return out;
}
