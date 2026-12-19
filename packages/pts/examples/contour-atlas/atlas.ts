// The atlas model: terrain, sea level, brush and contour set, with dirty flags so the heavy work runs at most once per frame
import { buildContours, type ContourSet } from './contours.ts';
import { blankField, findPeaks, resampleField, seedField, stamp, METRES, type Field, type Peak } from './heightfield.ts';
import { layoutSheet, type Sheet } from './layout.ts';
import { workspaceFor, type Workspace } from './marching.ts';

export const SEA_MIN = 0.12;
export const SEA_MAX = 0.7;

export interface AtlasOptions {
  preview: boolean;
  seed: number;
  textWidth: (text: string) => number;
}

export class Atlas {
  sheet!: Sheet;
  field!: Field;
  sea = 0.4;
  seed: number;
  set: ContourSet = { strokes: [], labels: [], levels: 0 };
  peaks: Peak[] = [];
  /** The field changed: contours, peaks and the tint need rebuilding. */
  dirty = true;
  /** Bumped by each rebuild so the scene knows to rebuild its paths and tint. */
  version = 0;
  /** +1 raises ground, -1 digs. */
  dir: 1 | -1 = 1;
  down = false;
  private ws!: Workspace;
  private last: [number, number] | null = null;
  private moved = false;
  private target: Float32Array | null = null;

  private o: AtlasOptions;

  constructor(o: AtlasOptions) {
    this.o = o;
    this.seed = o.seed;
  }

  get interval(): number {
    return this.o.preview ? 100 : 50;
  }

  get brushPx(): number {
    const m = this.sheet.map;
    return Math.min(this.o.preview ? 34 : 56, Math.max(20, Math.min(m.w, m.h) * 0.1));
  }

  /** Lays the sheet out for a new size. The first call seeds the terrain; later ones resample it onto the new grid. */
  layout(w: number, h: number): boolean {
    const next = layoutSheet(w, h, this.o.preview);
    const g = next.grid;
    const same = this.field && this.field.cols === g.cols && this.field.rows === g.rows && Math.abs(this.field.cell - g.cell) < 1e-6;
    this.sheet = next;
    if (same) {
      this.dirty = true;
      return false;
    }
    if (!this.field) {
      this.field = blankField(g);
      seedField(this.field, this.seed);
    } else {
      this.field = resampleField(this.field, g);
    }
    this.target = null;
    this.ws = workspaceFor(this.field);
    this.dirty = true;
    return true;
  }

  setSea(v: number): void {
    const s = Math.min(SEA_MAX, Math.max(SEA_MIN, v));
    if (Math.abs(s - this.sea) < 0.0015) return;
    this.sea = s;
    this.dirty = true;
  }

  /** Eases the current ground into a freshly seeded field over about a second. */
  reseed(seed: number): void {
    this.seed = seed;
    const t = blankField(this.field);
    seedField(t, seed);
    this.target = t.data;
  }

  /** Per frame: advances a terrain morph. */
  tick(dt: number): void {
    if (this.down && !this.moved && this.last) this.stampAt(this.last[0], this.last[1], 0.32 * dt);
    this.moved = false;
    if (!this.target) return;
    const k = Math.min(1, dt * 3.2);
    const d = this.field.data;
    let gap = 0;
    for (let i = 0; i < d.length; i++) {
      const diff = this.target[i]! - d[i]!;
      d[i] = d[i]! + diff * k;
      gap = Math.max(gap, Math.abs(diff));
    }
    if (gap < 0.004) {
      d.set(this.target);
      this.target = null;
    }
    this.dirty = true;
  }

  get morphing(): boolean {
    return this.target !== null;
  }

  private stampAt(px: number, py: number, amount: number): void {
    const f = this.field;
    const sigma = this.brushPx / f.cell / 1.35;
    stamp(f, (px - this.sheet.ox) / f.cell, (py - this.sheet.oy) / f.cell, sigma, amount * this.dir);
    this.dirty = true;
  }

  /** A pointer press in sheet px. Presses outside the map are ignored. */
  press(x: number, y: number): boolean {
    const m = this.sheet.map;
    if (x < m.x || y < m.y || x > m.x + m.w || y > m.y + m.h) return false;
    this.target = null;
    this.down = true;
    this.last = [x, y];
    this.moved = true;
    this.stampAt(x, y, 0.03);
    return true;
  }

  /** The pointer moved while pressed: stamps along the segment, at most 12 per call. */
  moveTo(x: number, y: number): void {
    if (!this.down || !this.last) return;
    const [lx, ly] = this.last;
    const dist = Math.hypot(x - lx, y - ly);
    const spacing = Math.max(3, this.brushPx * 0.3);
    const n = Math.min(12, Math.ceil(dist / spacing));
    for (let k = 1; k <= n; k++) this.stampAt(lx + ((x - lx) * k) / n, ly + ((y - ly) * k) / n, 0.028);
    this.last = [x, y];
    this.moved = dist > 0.5;
  }

  release(): void {
    if (!this.down) return;
    this.down = false;
    this.last = null;
    this.dirty = true;
  }

  /**
   * Rebuilds contours and peaks if the field changed. While a drag is live it
   * draws raw marching-squares lines; releasing marks the field dirty, so the next call smooths them.
   * Returns true when it rebuilt.
   */
  rebuild(): boolean {
    const draft = this.down && !this.o.preview; // a card's grid is small enough to smooth every frame
    if (!this.dirty) return false;
    this.dirty = false;
    const s = this.sheet;
    this.set = buildContours(
      this.field,
      this.sea,
      { interval: this.interval, steps: draft ? 1 : 2, ox: s.ox, oy: s.oy, textWidth: this.o.textWidth, maxLabels: this.o.preview ? 14 : 48 },
      this.ws,
    );
    this.peaks = findPeaks(this.field, this.sea + 0.06, this.o.preview ? 4 : 9, draft ? 4 : 3);
    this.version++;
    return true;
  }

  /** Metres above the sea of a field value. */
  metres(h: number): number {
    return Math.round(((h - this.sea) * METRES) / 5) * 5;
  }
}
