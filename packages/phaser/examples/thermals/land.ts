// Thermals land: terrain chunks, thermal columns and seeds, lantern pool
import * as Phaser from 'phaser';
import { CHUNK, chunkHeights, hash, heightAt, lanternsIn, type Lantern, type Thermal } from './terrain.ts';
import { nightness, type View } from './view.ts';

const CHUNKS = 7;
const STEP = 16;
const BOTTOM = 1800;
const LANTERNS = 12;
const COLUMNS = 4;
const SEED_CAP = 90;

const LAYERS: [number, number][] = [
  [0, 0x4d6b45],
  [34, 0x3a5340],
  [110, 0x2c4139],
  [260, 0x1f302f],
];

const pt = (x: number, y: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x, y);

export class Land {
  private chunks: Phaser.GameObjects.Graphics[] = [];
  private drawn: number[] = [];
  private drawnSeed = -1;
  private lanterns: Phaser.GameObjects.Image[] = [];
  private glows: Phaser.GameObjects.Image[] = [];
  private columns: Phaser.GameObjects.Image[] = [];
  private seeds: Phaser.GameObjects.Particles.ParticleEmitter;
  private seedDebt = 0;
  /** Lanterns already taken this round: id → model x (pruned once behind). */
  readonly taken = new Map<number, number>();
  /** The lanterns currently on screen (model coordinates), for pickup tests. */
  readonly live: Lantern[] = [];

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < CHUNKS; i++) {
      this.chunks.push(scene.add.graphics().setDepth(7));
      this.drawn.push(Number.NaN);
    }
    for (let i = 0; i < LANTERNS; i++) {
      this.glows.push(scene.add.image(0, 0, 'th-glow').setDepth(11).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
      this.lanterns.push(scene.add.image(0, 0, 'th-lantern').setDepth(11).setVisible(false));
    }
    for (let i = 0; i < COLUMNS; i++) {
      this.columns.push(scene.add.image(0, 0, 'th-column').setOrigin(0.5, 1).setDepth(10).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
    }
    this.seeds = scene.add
      .particles(0, 0, 'th-dot', {
        emitting: false,
        maxAliveParticles: SEED_CAP,
        lifespan: { min: 3000, max: 4200 },
        speedY: { min: -210, max: -130 },
        speedX: { min: -16, max: 16 },
        scale: { start: 0.45, end: 0.2 },
        alpha: { start: 0.95, end: 0 },
        tint: 0xfff0c8,
        blendMode: 'ADD',
      })
      .setDepth(10);
  }

  /** The particle emitters whose particles live in scene space (for rebasing). */
  get emitters(): Phaser.GameObjects.Particles.ParticleEmitter[] {
    return [this.seeds];
  }

  /** A new round: forget what was taken and force every chunk to redraw for the new seed. */
  reset(): void {
    this.taken.clear();
    this.drawn.fill(Number.NaN);
    this.seeds.killAll();
    this.seedDebt = 0;
  }

  update(v: View, thermals: readonly Thermal[], viewport: { l: number; r: number }): void {
    this.updateChunks(v, viewport);
    this.updateColumns(v, thermals);
    this.updateLanterns(v, viewport);
  }

  private updateChunks(v: View, vp: { l: number; r: number }): void {
    const first = Math.floor(vp.l / CHUNK);
    const last = Math.floor(vp.r / CHUNK);
    if (this.drawnSeed !== v.seed) {
      this.drawn.fill(Number.NaN);
      this.drawnSeed = v.seed;
    }
    for (let i = first; i <= last && i - first < CHUNKS; i++) {
      const slot = ((i % CHUNKS) + CHUNKS) % CHUNKS;
      const g = this.chunks[slot]!;
      if (this.drawn[slot] !== i) {
        this.drawn[slot] = i;
        this.drawChunk(g, i, v.seed);
      }
      g.setPosition(i * CHUNK - v.base, 0).setVisible(true);
    }
    // Slots the view does not need are hidden, not freed: the pool never grows.
    for (let s = 0; s < CHUNKS; s++) {
      const i = this.drawn[s]!;
      if (Number.isNaN(i) || i < first || i > last) this.chunks[s]!.setVisible(false);
    }
  }

  private drawChunk(g: Phaser.GameObjects.Graphics, index: number, seed: number): void {
    const h = chunkHeights(index, seed, STEP);
    g.clear();
    for (const [off, colour] of LAYERS) {
      const pts = h.map((y, k) => pt(k * STEP, y + off));
      pts.push(pt(CHUNK, BOTTOM), pt(0, BOTTOM));
      g.fillStyle(colour, 1).fillPoints(pts, true);
    }
    // Light and shade: slopes that face the low sun ahead catch it, the others sit in shadow.
    for (let k = 0; k < h.length - 1; k++) {
      const a = h[k]!;
      const b = h[k + 1]!;
      const lit = b < a;
      g.fillStyle(lit ? 0xf5c27a : 0x1b2a2e, lit ? 0.34 : 0.3);
      g.fillPoints(
        [pt(k * STEP, a), pt((k + 1) * STEP, b), pt((k + 1) * STEP, b + 30), pt(k * STEP, a + 30)],
        true,
      );
    }
    // The warm rim along the crest.
    g.lineStyle(3, 0xffd9a0, 0.85).beginPath();
    h.forEach((y, k) => (k === 0 ? g.moveTo(0, y) : g.lineTo(k * STEP, y)));
    g.strokePath();
    // Grass blades on the crest and flecks of earth below it.
    for (let j = 0; j < 46; j++) {
      const x = hash(index * 211 + j, seed + 31) * CHUNK;
      const y = heightAt(index * CHUNK + x, seed);
      const len = 5 + hash(index * 211 + j, seed + 32) * 7;
      g.fillStyle(j % 3 === 0 ? 0xe9d28c : 0x6f9456, 0.9).fillTriangle(x - 2, y + 2, x + 2, y + 2, x + (j % 2 ? 3 : -3), y - len);
    }
    for (let j = 0; j < 70; j++) {
      const x = hash(index * 307 + j, seed + 41) * CHUNK;
      const y = heightAt(index * CHUNK + x, seed) + 12 + hash(index * 307 + j, seed + 42) * 200;
      g.fillStyle(j % 4 === 0 ? 0x587a50 : 0x16231f, 0.35).fillCircle(x, y, 1.5 + (j % 3));
    }
  }

  private updateColumns(v: View, thermals: readonly Thermal[]): void {
    const night = nightness(v.dist);
    const left = v.base + v.left;
    const right = left + v.width;
    let n = 0;
    for (const t of thermals) {
      if (n >= COLUMNS) break;
      if (t.x + t.halfWidth < left || t.x - t.halfWidth > right) continue;
      const ground = heightAt(t.x, v.seed);
      const col = this.columns[n++]!;
      const shimmer = 0.5 + 0.5 * Math.sin(v.time / 700 + t.id * 2);
      col
        .setPosition(t.x - v.base, ground)
        .setDisplaySize(t.halfWidth * 2, ground - t.top)
        .setAlpha((0.11 + 0.05 * shimmer) * (1 + night * 0.6))
        .setTint(night > 0.5 ? 0xbfd0ff : 0xffd79a)
        .setVisible(true);
      this.seedDebt += v.dt * (v.preview ? 7 : 12);
      while (this.seedDebt >= 1) {
        this.seedDebt -= 1;
        const sx = t.x - v.base + (Math.random() - 0.5) * t.halfWidth * 1.7;
        this.seeds.emitParticleAt(sx, Math.min(ground - 6, v.top + v.height + 30), 1);
      }
    }
    for (; n < COLUMNS; n++) this.columns[n]!.setVisible(false);
  }

  private updateLanterns(v: View, vp: { l: number; r: number }): void {
    const found = lanternsIn(vp.l - 40, vp.r + 40, v.seed);
    this.live.length = 0;
    let n = 0;
    for (const l of found) {
      if (n >= LANTERNS) break;
      if (this.taken.has(l.id)) continue;
      this.live.push(l);
      const bob = Math.sin(v.time / 480 + l.id) * 5;
      const x = l.x - v.base;
      this.lanterns[n]!.setPosition(x, l.y + bob).setVisible(true).setRotation(Math.sin(v.time / 700 + l.id) * 0.08);
      const night = nightness(v.dist);
      this.glows[n]!
        .setPosition(x, l.y + bob + 4)
        .setScale(0.9 + 0.12 * Math.sin(v.time / 260 + l.id))
        .setAlpha(0.45 + 0.4 * night)
        .setTint(0xffa850)
        .setVisible(true);
      n++;
    }
    for (; n < LANTERNS; n++) {
      this.lanterns[n]!.setVisible(false);
      this.glows[n]!.setVisible(false);
    }
    // Forget pickups that fell behind the view.
    if (this.taken.size > 40) for (const [id, x] of this.taken) if (x < vp.l - 600) this.taken.delete(id);
  }
}
