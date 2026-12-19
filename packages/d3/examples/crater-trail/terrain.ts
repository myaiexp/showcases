// Terrain model: bilinear heights, route sampling, climb stats, Naismith
import * as d3 from 'd3';

/** A row-major grid of heights in metres (the shape of the docs' volcano data). */
export interface HeightGrid {
  width: number;
  height: number;
  values: ArrayLike<number>;
}

export interface Pt {
  x: number;
  y: number;
}

export interface ProfilePoint extends Pt {
  /** Distance along the route in metres. */
  d: number;
  /** Height in metres. */
  z: number;
}

export interface RouteStats {
  /** Metres along the ground. */
  distance: number;
  ascent: number;
  descent: number;
  /** Steepest grade in percent, measured over stretches of at least GRADE_SPAN metres. */
  maxGrade: number;
  minZ: number;
  maxZ: number;
}

/** The grid is treated as 10 m cells: an approximation, heights come from the data. */
export const CELL = 10;
/** Grade is measured over at least this many metres, so one steep sample does not count. */
export const GRADE_SPAN = 20;

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** Bilinear height at (x, y) in grid units: whole numbers are the grid points. Clamped to the grid. */
export function heightAt(v: HeightGrid, x: number, y: number): number {
  const fx = clamp(x, 0, v.width - 1);
  const fy = clamp(y, 0, v.height - 1);
  const x0 = Math.min(Math.floor(fx), v.width - 2);
  const y0 = Math.min(Math.floor(fy), v.height - 2);
  const tx = fx - x0;
  const ty = fy - y0;
  const at = (i: number, j: number): number => v.values[j * v.width + i] ?? 0;
  const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
  const bottom = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
  return top * (1 - ty) + bottom * ty;
}

type Bezier = [Pt, Pt, Pt, Pt];

/** The cubic segments d3's curveCatmullRom draws through `points`, recorded from its own output. */
function bezierSegments(points: Pt[]): Bezier[] {
  const segments: Bezier[] = [];
  let at: Pt = { x: 0, y: 0 };
  const recorder = {
    moveTo(x: number, y: number) {
      at = { x, y };
    },
    lineTo(x: number, y: number) {
      const to = { x, y };
      segments.push([at, at, to, to]);
      at = to;
    },
    bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
      const to = { x, y };
      segments.push([at, { x: x1, y: y1 }, { x: x2, y: y2 }, to]);
      at = to;
    },
    closePath() {},
  };
  d3.line<Pt>()
    .x((p) => p.x)
    .y((p) => p.y)
    .curve(d3.curveCatmullRom)
    .context(recorder as unknown as CanvasRenderingContext2D)(points);
  return segments;
}

const FLATTEN = 20;

function bezierAt([p0, p1, p2, p3]: Bezier, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const e = t * t * t;
  return { x: a * p0.x + b * p1.x + c * p2.x + e * p3.x, y: a * p0.y + b * p1.y + c * p2.y + e * p3.y };
}

/**
 * Points every `step` grid units of arc length along the Catmull-Rom curve through `points`
 * (the same curve `d3.line().curve(d3.curveCatmullRom)` draws), first and last point included.
 */
export function sampleRoute(points: Pt[], step: number): Pt[] {
  if (points.length < 2) return points.map((p) => ({ ...p }));
  const poly: Pt[] = [];
  for (const seg of bezierSegments(points)) {
    for (let i = poly.length === 0 ? 0 : 1; i <= FLATTEN; i++) poly.push(bezierAt(seg, i / FLATTEN));
  }
  const cum = [0];
  for (let i = 1; i < poly.length; i++) {
    const a = poly[i - 1] as Pt;
    const b = poly[i] as Pt;
    cum.push((cum[i - 1] as number) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = cum[cum.length - 1] as number;
  const count = Math.max(1, Math.ceil(total / step));
  const out: Pt[] = [];
  let j = 1;
  for (let k = 0; k <= count; k++) {
    const s = (k / count) * total;
    while (j < poly.length - 1 && (cum[j] as number) < s) j++;
    const a = poly[j - 1] as Pt;
    const b = poly[j] as Pt;
    const span = (cum[j] as number) - (cum[j - 1] as number);
    const f = span > 0 ? (s - (cum[j - 1] as number)) / span : 0;
    out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  return out;
}

/** Each sample with its distance along the ground (metres) and its height. */
export function profileOf(samples: Pt[], v: HeightGrid, cell = CELL): ProfilePoint[] {
  let d = 0;
  return samples.map((p, i) => {
    const prev = samples[i - 1];
    if (prev) d += Math.hypot(p.x - prev.x, p.y - prev.y) * cell;
    return { x: p.x, y: p.y, d, z: heightAt(v, p.x, p.y) };
  });
}

/** Distance, ascent, descent and steepest grade of a profile. */
export function statsOf(profile: ProfilePoint[]): RouteStats {
  let ascent = 0;
  let descent = 0;
  let maxGrade = 0;
  let j = 0;
  profile.forEach((p, i) => {
    const prev = profile[i - 1];
    if (prev) {
      const dz = p.z - prev.z;
      if (dz > 0) ascent += dz;
      else descent -= dz;
    }
    j = Math.max(j, i);
    while (j < profile.length - 1 && (profile[j] as ProfilePoint).d - p.d < GRADE_SPAN) j++;
    const q = profile[j] as ProfilePoint;
    if (q.d - p.d >= GRADE_SPAN) maxGrade = Math.max(maxGrade, (Math.abs(q.z - p.z) / (q.d - p.d)) * 100);
  });
  const [minZ = 0, maxZ = 0] = d3.extent(profile, (p) => p.z);
  return { distance: profile.length ? (profile[profile.length - 1] as ProfilePoint).d : 0, ascent, descent, maxGrade, minZ, maxZ };
}

/** Samples a route over the grid and measures it. */
export function routeStats(samples: Pt[], v: HeightGrid, cell = CELL): RouteStats {
  return statsOf(profileOf(samples, v, cell));
}

/** Naismith's rule: an hour per 5 km walked plus an hour per 600 m climbed. */
export function naismith(km: number, ascentM: number): number {
  return km / 5 + ascentM / 600;
}

/** Hours as "h:mm", rounded to the nearest minute. */
export function formatHours(hours: number): string {
  const total = Math.round(hours * 60);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const byDistance = d3.bisector<ProfilePoint, number>((p) => p.d).center;

/** The profile at distance `d`, interpolated between samples; null for an empty profile. */
export function profileAt(profile: ProfilePoint[], d: number): ProfilePoint | null {
  if (profile.length === 0) return null;
  const last = profile[profile.length - 1] as ProfilePoint;
  const dd = clamp(d, 0, last.d);
  const i = byDistance(profile, dd);
  const a = profile[i] as ProfilePoint;
  const b = profile[dd >= a.d ? Math.min(i + 1, profile.length - 1) : i - 1] as ProfilePoint;
  const f = b.d === a.d ? 0 : (dd - a.d) / (b.d - a.d);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, d: dd, z: a.z + (b.z - a.z) * f };
}

/** Grade in percent around distance `d`, over a window of GRADE_SPAN metres. */
export function gradeAt(profile: ProfilePoint[], d: number): number {
  const a = profileAt(profile, d - GRADE_SPAN / 2);
  const b = profileAt(profile, d + GRADE_SPAN / 2);
  if (!a || !b || b.d <= a.d) return 0;
  return ((b.z - a.z) / (b.d - a.d)) * 100;
}
