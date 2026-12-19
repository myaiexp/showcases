// The side's plan: ring radii, which tracks get which rings, the fitted type size, the arm's path
import { prepareWithSegments, type PreparedTextWithSegments } from '@chenglou/pretext';
import { poemText, type Side } from './data.ts';
import { pressed, type Ring } from './press.ts';

export type TrackPlan = { id: string; title: string; rings: Ring[] };
export type Plan = { tracks: TrackPlan[]; done: boolean; size: number };
export type Spec = { R: number; labelR: number; ls: number; gap: number; font: (px: number) => string };

const memo = new Map<string, PreparedTextWithSegments>();

/** One prepared handle per text x font x tracking, bounded: a fit prepares a handful of sizes. */
export function prep(text: string, font: string, ls: number): PreparedTextWithSegments {
  const key = `${font}|${ls}|${text}`;
  let p = memo.get(key);
  if (!p) {
    if (memo.size > 256) memo.clear();
    memo.set(key, (p = prepareWithSegments(text, font, { letterSpacing: ls })));
  }
  return p;
}

/** Ring radii from the rim in toward the label, one pitch apart. */
export function radiiFor(size: number, spec: Pick<Spec, 'R' | 'labelR'>): number[] {
  const pitch = size * 1.38;
  const out: number[] = [];
  for (let r = spec.R - size * 0.95 - 3; r >= spec.labelR + size * 0.9; r -= pitch) out.push(r);
  return out;
}

/** Presses each track in turn into the next free rings, leaving one blank ring between tracks. */
export function planSide(side: Side, size: number, spec: Spec): Plan {
  const radii = radiiFor(size, spec);
  const tracks: TrackPlan[] = [];
  let at = 0;
  let done = true;
  for (const poem of side.tracks) {
    const p = prep(poemText(poem), spec.font(size), spec.ls);
    const res = pressed(p, radii.slice(at), spec.gap, spec.ls);
    tracks.push({ id: poem.id, title: poem.title, rings: res.rings });
    at += res.rings.length + 1;
    if (!res.done) done = false;
  }
  return { tracks, done, size };
}

/** The largest whole-pixel size at which both sides' tracks all find room (min if none). */
export function fitSize(sides: Side[], spec: Spec, min = 7, max = 28): number {
  const fits = (s: number): boolean => sides.every((side) => planSide(side, s, spec).done);
  if (!fits(min)) return min;
  let lo = min;
  let hi = max;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  while (lo < max && fits(lo + 1)) lo++; // fitting is not strictly monotonic
  return lo;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** The arm's place among `n` rings after `t` revolutions: sits on a ring, eases to the next late in each turn. */
export function armPosition(t: number, n: number): number {
  if (n <= 1) return 0;
  const i = Math.min(n - 1, Math.max(0, Math.floor(t)));
  const f = Math.min(1, Math.max(0, t - i));
  return Math.min(n - 1, i + smooth(Math.min(1, Math.max(0, (f - 0.7) / 0.3))));
}

/** The radius under the stylus at a fractional ring position. */
export function radiusAt(rings: Ring[], pos: number): number {
  if (rings.length === 0) return 0;
  const i = Math.min(rings.length - 1, Math.max(0, Math.floor(pos)));
  const j = Math.min(rings.length - 1, i + 1);
  return rings[i]!.radius + (rings[j]!.radius - rings[i]!.radius) * Math.min(1, Math.max(0, pos - i));
}
