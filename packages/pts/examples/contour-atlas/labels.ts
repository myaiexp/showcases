// Labels along a line: where a number fits, and the gap cut in the line beneath it
import { Pt } from 'pts';

export interface Placed {
  x: number;
  y: number;
  /** Radians, always upright (never more than a quarter turn from horizontal). */
  angle: number;
  /** Arc-length interval the label covers, plus its padding. */
  s0: number;
  s1: number;
}

/** Cumulative arc length at each point; a closed line includes its closing segment at the end. */
export function arcLengths(pts: Pt[], closed: boolean): number[] {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1]! + Math.hypot(pts[i]![0]! - pts[i - 1]![0]!, pts[i]![1]! - pts[i - 1]![1]!));
  if (closed && pts.length > 1) s.push(s[s.length - 1]! + Math.hypot(pts[0]![0]! - pts[pts.length - 1]![0]!, pts[0]![1]! - pts[pts.length - 1]![1]!));
  return s;
}

/** The point and heading at arc length `at` (wrapping on a closed line). */
export function pointAt(pts: Pt[], s: number[], closed: boolean, at: number): { x: number; y: number; angle: number } {
  const total = s[s.length - 1]!;
  const a = closed ? ((at % total) + total) % total : Math.min(total, Math.max(0, at));
  let i = 1;
  while (i < s.length - 1 && s[i]! < a) i++;
  const p = pts[i - 1]!;
  const q = pts[i % pts.length]!;
  const len = s[i]! - s[i - 1]! || 1;
  const t = (a - s[i - 1]!) / len;
  return { x: p[0]! + (q[0]! - p[0]!) * t, y: p[1]! + (q[1]! - p[1]!) * t, angle: Math.atan2(q[1]! - p[1]!, q[0]! - p[0]!) };
}

const turn = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));

/**
 * Up to `count` label spots of `width` along the line, each on the straightest stretch
 * (least total turning over the label's span) and spaced apart. [] when the line is too short
 * to carry one with room to spare.
 */
export function placeLabels(pts: Pt[], closed: boolean, width: number, count: number, pad = 5): Placed[] {
  if (pts.length < 3) return [];
  const s = arcLengths(pts, closed);
  const total = s[s.length - 1]!;
  const need = width + pad * 2;
  if (total < need * 2.2) return [];
  const step = Math.max(2, need / 4);
  const cand: { at: number; bend: number }[] = [];
  const lo = closed ? 0 : need / 2 + step;
  const hi = closed ? total : total - need / 2 - step;
  for (let at = lo; at <= hi; at += step) {
    let bend = 0;
    let prev = pointAt(pts, s, closed, at - need / 2).angle;
    for (let k = 1; k <= 4; k++) {
      const a = pointAt(pts, s, closed, at - need / 2 + (need * k) / 4).angle;
      bend += turn(prev, a);
      prev = a;
    }
    cand.push({ at, bend });
  }
  cand.sort((a, b) => a.bend - b.bend);
  const chosen: number[] = [];
  const apart = closed ? total / (count * 1.6) : need * 2;
  for (const c of cand) {
    if (chosen.length >= count) break;
    const far = chosen.every((o) => {
      const d = Math.abs(o - c.at);
      return Math.min(d, closed ? total - d : d) >= apart;
    });
    if (far) chosen.push(c.at);
  }
  return chosen.map((at) => {
    const p = pointAt(pts, s, closed, at);
    // keep the text upright: a line heading left is read from the other end
    const flip = Math.abs(p.angle) > Math.PI / 2;
    return { x: p.x, y: p.y, angle: flip ? p.angle - Math.sign(p.angle) * Math.PI : p.angle, s0: at - need / 2, s1: at + need / 2 };
  });
}

/**
 * The line with the given arc-length intervals removed, as open pieces. A closed line comes
 * back as pieces too (its last piece rejoins the first when nothing is cut).
 */
export function cutGaps(pts: Pt[], closed: boolean, gaps: { s0: number; s1: number }[]): Pt[][] {
  const s = arcLengths(pts, closed);
  const ring = closed ? [...pts, pts[0]!] : pts;
  if (!gaps.length) return [ring];
  const total = s[s.length - 1]!;
  // wrap gaps that straddle the seam of a closed line into two
  const cuts: { s0: number; s1: number }[] = [];
  for (const g of gaps) {
    if (closed && g.s0 < 0) {
      cuts.push({ s0: 0, s1: g.s1 }, { s0: total + g.s0, s1: total });
    } else if (closed && g.s1 > total) {
      cuts.push({ s0: g.s0, s1: total }, { s0: 0, s1: g.s1 - total });
    } else cuts.push(g);
  }
  cuts.sort((a, b) => a.s0 - b.s0);
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  let ci = 0;
  for (let i = 0; i < ring.length; i++) {
    const at = s[i]!;
    while (ci < cuts.length && cuts[ci]!.s1 < at) ci++;
    const inside = ci < cuts.length && at >= cuts[ci]!.s0 && at <= cuts[ci]!.s1;
    if (inside) {
      if (cur.length > 1) out.push(cur);
      cur = [];
    } else cur.push(ring[i]!);
  }
  if (cur.length > 1) out.push(cur);
  return out;
}
