// Guilloché curve generators: trochoids, a rounded frame with wavy band lines, and swelling stroke profiles
import paper from 'paper';

/** `draft` is about a quarter of `full` in segments: fewer samples per wave and fewer lines. */
export type Quality = 'draft' | 'full';
export const SAMPLES_PER_WAVE: Record<Quality, number> = { draft: 3, full: 8 };

/** A closed Bézier path through `pts`, with Catmull-Rom handles so few samples still read as smooth. */
export function smoothClosed(pts: paper.Point[]): paper.Path {
  const n = pts.length;
  const segs = pts.map((p, i) => {
    const prev = pts[(i + n - 1) % n]!;
    const next = pts[(i + 1) % n]!;
    const h = next.subtract(prev).divide(6);
    return new paper.Segment(p, h.multiply(-1), h);
  });
  return new paper.Path({ segments: segs, closed: true, insert: false });
}

export interface TrochoidSpec {
  /** `hypo` rolls the circle inside (the loops point in), `epi` outside. */
  kind: 'hypo' | 'epi';
  /** Fixed circle radius over rolling circle radius: the number of lobes. */
  lobes: number;
  /** Pen distance from the rolling circle's centre, in rolling-circle radii. */
  reach: number;
  /** Outer radius of the finished curve, in px. */
  radius: number;
  /** The largest reach of its family, so that every curve of a family shares one scale. */
  reachMax: number;
  rotation: number;
  quality: Quality;
}

/** Radius, in rolling-circle radii, of the circle that the pen's path is centred on. */
function centreRadius(kind: 'hypo' | 'epi', lobes: number): number {
  return kind === 'hypo' ? lobes - 1 : lobes + 1;
}

/** One closed hypotrochoid or epitrochoid, scaled so the family's largest curve reaches `radius`. */
export function trochoid(spec: TrochoidSpec): paper.Path {
  const { kind, lobes, reach, radius, reachMax, rotation, quality } = spec;
  const a = centreRadius(kind, lobes);
  const turns = a; // the pen circles this many times per revolution: one wave each
  const k = radius / (a + reachMax);
  const c = kind === 'hypo' ? 1 : -1;
  const n = Math.max(12, Math.ceil(turns * SAMPLES_PER_WAVE[quality]));
  const pts: paper.Point[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = a * Math.cos(t) + c * reach * Math.cos(turns * t);
    const y = a * Math.sin(t) - reach * Math.sin(turns * t);
    pts.push(new paper.Point(x * k, y * k));
  }
  const path = smoothClosed(pts);
  path.rotate(rotation, new paper.Point(0, 0));
  return path;
}

export interface Frame {
  length: number;
  /** The point `s` along the frame (clockwise from the top edge's start) pushed `inward` px toward the middle. */
  at(s: number, inward: number): paper.Point;
}

/** A rounded rectangle walked by arc length: four straights and four quarter arcs. */
export function roundedFrame(x: number, y: number, w: number, h: number, r: number): Frame {
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const arc = (Math.PI / 2) * r;
  const length = 2 * sw + 2 * sh + 4 * arc;
  const at = (s: number, inward: number): paper.Point => {
    let d = ((s % length) + length) % length;
    const corner = (cx: number, cy: number, a0: number, t: number): paper.Point => {
      const ang = a0 + t / r;
      const rr = r - inward;
      return new paper.Point(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
    };
    if (d < sw) return new paper.Point(x + r + d, y + inward);
    d -= sw;
    if (d < arc) return corner(x + w - r, y + r, -Math.PI / 2, d);
    d -= arc;
    if (d < sh) return new paper.Point(x + w - inward, y + r + d);
    d -= sh;
    if (d < arc) return corner(x + w - r, y + h - r, 0, d);
    d -= arc;
    if (d < sw) return new paper.Point(x + w - r - d, y + h - inward);
    d -= sw;
    if (d < arc) return corner(x + r, y + h - r, Math.PI / 2, d);
    d -= arc;
    if (d < sh) return new paper.Point(x + inward, y + h - r - d);
    d -= sh;
    return corner(x + r, y + r, Math.PI, d);
  };
  return { length, at };
}

export interface BandSpec {
  frame: Frame;
  /** Distance of the wave's centre line from the frame, and its swing. */
  mid: number;
  amp: number;
  /** Whole waves around the frame (an integer, so the line closes). */
  waves: number;
  phase: number;
  /** Beats of an amplitude envelope: 0 for none. The beats against the waves give the interference. */
  beats: number;
  beatDepth: number;
  quality: Quality;
}

/** One closed wavy line along the frame. */
export function bandLine(spec: BandSpec): paper.Path {
  const { frame, mid, amp, waves, phase, beats, beatDepth, quality } = spec;
  const n = waves * SAMPLES_PER_WAVE[quality];
  const pts: paper.Point[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const env = beats ? 1 - beatDepth + beatDepth * Math.cos(u * beats * Math.PI * 2) : 1;
    const off = mid + amp * env * Math.sin(u * waves * Math.PI * 2 + phase);
    pts.push(frame.at(u * frame.length, off));
  }
  return smoothClosed(pts);
}

/** Alternating thin and thick stops around a closed path, `swells` of each; `swell` 0 is an even line. */
export function swellProfile(length: number, swells: number, shift: number, swell: number): paper.StrokeProfileStop[] {
  const thin = 1 - 0.78 * swell;
  const thick = 1 + 1.4 * swell;
  const stops: paper.StrokeProfileStop[] = [];
  for (let j = 0; j < swells; j++) {
    for (const [f, width] of [[0, thin], [0.5, thick]] as const) {
      const offset = ((((j + f) / swells + shift) % 1) + 1) % 1;
      stops.push(new paper.StrokeProfileStop({ offset: offset * length, width, smooth: true }));
    }
  }
  return stops;
}
