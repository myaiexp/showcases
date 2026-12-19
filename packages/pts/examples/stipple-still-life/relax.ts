// Weighted Voronoi relaxation: site budget, seeding, density map, relax step
import { Bound, Create, Group, Num, Polygon, Pt } from 'pts';

/** Darkness (0 paper .. 1 ink) as a coarse grid laid over a width x height area. */
export class Density {
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  readonly data: Float32Array;

  constructor(cols: number, rows: number, width: number, height: number, data = new Float32Array(cols * rows)) {
    this.cols = cols;
    this.rows = rows;
    this.width = width;
    this.height = height;
    this.data = data;
  }

  /** A map that is the same everywhere (the test's uniform case). */
  static uniform(width: number, height: number, v = 1): Density {
    return new Density(8, 8, width, height, new Float32Array(64).fill(v));
  }

  at(x: number, y: number): number {
    const c = Math.min(this.cols - 1, Math.max(0, Math.floor((x / this.width) * this.cols)));
    const r = Math.min(this.rows - 1, Math.max(0, Math.floor((y / this.height) * this.rows)));
    return this.data[r * this.cols + c]!;
  }

  /**
   * Fills from RGBA pixels of a greyscale picture. A photograph's mid greys would barely draw dots, so the
   * levels are stretched: light greys (wall, lit fruit) stay near bare paper, mid greys already get a fair
   * scatter and anything under about 110 is solid ink.
   */
  fromPixels(rgba: ArrayLike<number>): this {
    const n = this.cols * this.rows;
    for (let i = 0; i < n; i++) {
      const dark = 1 - rgba[i * 4]! / 255;
      this.data[i] = Math.min(1, Math.max(0, (dark - 0.06) / 0.52));
    }
    return this;
  }
}

/** How many stipples this screen gets: about one per 300 px², fewer on small screens and few cores (a picture needs this many to read). */
export function siteBudget(width: number, height: number, opt: { preview: boolean; cores?: number }): number {
  let n = (width * height) / 300;
  if (width < 500) n *= 0.9;
  if (opt.cores !== undefined && opt.cores <= 4) n *= 0.8;
  const cap = opt.preview ? 500 : 2400;
  return Math.round(Math.min(cap, Math.max(120, n)));
}

/**
 * n starting sites from a Poisson-disk sample about three times as dense as needed. With a density
 * map the sample is thinned by weighted draws (dark places keep more), so the relaxation starts near
 * its answer; without one it is thinned evenly. Reproducible for a given seed string.
 */
export function seedSites(width: number, height: number, n: number, seed: string, density?: Density): Pt[] {
  const bound = Bound.fromGroup(Group.fromArray([[0, 0], [width, height]]));
  const radius = Math.sqrt((width * height) / (3 * n)) * 0.8;
  Num.seed(seed);
  const sampled = Create.sampling(bound, radius);
  const keyed = sampled.map((p) => {
    const w = density ? density.at(p.x, p.y) + 0.02 : 1;
    // Efraimidis-Spirakis: the n largest keys are a weighted sample without replacement.
    return { p, key: Math.pow(Num.random(), 1 / w) };
  });
  keyed.sort((a, b) => b.key - a.key);
  const out = keyed.slice(0, n).map(({ p }) => new Pt(p.x, p.y));
  while (out.length < n) out.push(new Pt(Num.randomRange(1, width - 1), Num.randomRange(1, height - 1)));
  return out;
}

/**
 * One relaxation step. Each site moves `rate` of the way to the density-weighted centroid of its
 * Voronoi cell: the sum over the cell's triangle fan of Polygon.centroid weighted by Polygon.area
 * times the density at that centroid. Returns the mean distance moved.
 */
export function relaxStep(sites: Pt[], bound: Bound, density: Density, rate = 0.85): number {
  const del = Create.delaunay(sites);
  del.delaunay();
  const cells = del.voronoi(bound);
  const x0 = bound[0]!.x + 0.5;
  const y0 = bound[0]!.y + 0.5;
  const x1 = bound[1]!.x - 0.5;
  const y1 = bound[1]!.y - 0.5;
  let moved = 0;
  for (let i = 0; i < sites.length; i++) {
    const cell = cells[i];
    if (!cell || cell.length < 3) continue;
    const a = cell[0]!;
    let sx = 0;
    let sy = 0;
    let sw = 0;
    for (let k = 1; k < cell.length - 1; k++) {
      const tri = [a, cell[k]!, cell[k + 1]!];
      const c = Polygon.centroid(tri);
      // Squared: a plain-density Lloyd settles at dot density ~ sqrt(density); squaring makes it ~ density.
      const d = density.at(c.x, c.y);
      const w = Polygon.area(tri) * (d * d + 0.002);
      sx += c.x * w;
      sy += c.y * w;
      sw += w;
    }
    if (sw <= 0) continue;
    const s = sites[i]!;
    const nx = Math.min(x1, Math.max(x0, s.x + (sx / sw - s.x) * rate));
    const ny = Math.min(y1, Math.max(y0, s.y + (sy / sw - s.y) * rate));
    moved += Math.hypot(nx - s.x, ny - s.y);
    s.x = nx;
    s.y = ny;
  }
  return moved / Math.max(1, sites.length);
}

/** Runs relaxation steps at most one per frame, stops once settled, restarts on request. */
export class Relaxer {
  /** Steps run since the last restart (a hard stop, in case a layout only ever jitters). */
  steps = 0;
  settled = false;
  /** Smoothed milliseconds per step and how many steps it is averaged over, for shedding sites. */
  avgMs = 0;
  samples = 0;
  /** Consecutive steps that each took longer than the shed threshold (measured around the step alone). */
  overRun = 0;
  /** Frames still to skip after a step that overran its frame budget. */
  private skip = 0;

  readonly maxSteps: number;
  readonly budgetMs: number;

  constructor(maxSteps = 260, budgetMs = 9) {
    this.maxSteps = maxSteps;
    this.budgetMs = budgetMs;
  }

  /** Forgets the timing, after the site count changed. */
  resetTiming(): void {
    this.avgMs = 0;
    this.samples = 0;
    this.overRun = 0;
  }

  restart(): void {
    this.settled = false;
    this.steps = 0;
  }

  /** Call once per frame. Returns true when sites moved (so the picture needs redrawing). */
  tick(sites: Pt[], bound: Bound, density: Density, now: () => number = () => performance.now(), overMs = Infinity): boolean {
    if (this.settled) return false;
    if (this.skip > 0) {
      this.skip--;
      return false;
    }
    const t0 = now();
    const mean = relaxStep(sites, bound, density);
    const ms = now() - t0;
    // A slow step is spread over more frames (up to every fifth); a quick one earns the rate back.
    this.skip = Math.min(4, Math.floor(ms / this.budgetMs));
    this.avgMs = this.samples === 0 ? ms : this.avgMs * 0.7 + ms * 0.3;
    this.samples++;
    this.overRun = ms > overMs ? this.overRun + 1 : 0;
    this.steps++;
    const spacing = Math.sqrt((bound[1]!.x - bound[0]!.x) * (bound[1]!.y - bound[0]!.y) / sites.length);
    if (mean < spacing * 0.01 || this.steps >= this.maxSteps) this.settled = true;
    return true;
  }
}
