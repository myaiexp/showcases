// The lit board: tilemap, gardener, pots, sprouts, target lights, leaf burst
import * as Phaser from 'phaser';
import { PALETTE, T_FLOOR, T_SUN, T_WALL, TILE, TILE_KEY } from './textures.ts';
import { LEVELS } from './levels.ts';
import { parse, type Dir, type Layout, type State } from './sokoban.ts';

const ANGLE: Record<Dir, number> = { R: 0, D: 90, L: 180, U: 270 };

/** The most pots and targets any level has: the pools are this big, sized once at boot. */
const MOST = LEVELS.reduce((m, l) => Math.max(m, parse(l.map).pots.length), 0);

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class Board {
  rect: Rect = { x: 0, y: 0, width: TILE, height: TILE };
  private readonly scene: Phaser.Scene;
  private readonly ground: Phaser.GameObjects.TileSprite;
  private readonly gardener: Phaser.GameObjects.Image;
  private readonly pots: Phaser.GameObjects.Image[] = [];
  private readonly sprouts: Phaser.GameObjects.Image[] = [];
  private readonly sprouted: boolean[] = [];
  private readonly lights: Phaser.GameObjects.Light[] = [];
  private readonly leaves: Phaser.GameObjects.Particles.ParticleEmitter;
  private map: Phaser.Tilemaps.Tilemap | null = null;
  private layout: Layout | null = null;
  private count = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    scene.lights.enable().setAmbientColor(PALETTE.ambient);
    this.ground = scene.add.tileSprite(0, 0, 3600, 3600, 'gh-ground').setDepth(-10);
    for (let i = 0; i < MOST; i++) {
      this.pots.push(scene.add.image(0, 0, 'gh-pot').setDepth(2).setLighting(true).setVisible(false));
      this.sprouts.push(scene.add.image(0, 0, 'gh-sprout').setDepth(4).setLighting(true).setVisible(false));
      this.sprouted.push(false);
      this.lights.push(scene.lights.addLight(0, 0, 120, PALETTE.sun, 0, 14));
    }
    this.gardener = scene.add.image(0, 0, 'gh-gardener').setDepth(3).setLighting(true);
    this.leaves = scene.add
      .particles(0, 0, 'gh-leaf', {
        emitting: false,
        lifespan: { min: 420, max: 800 },
        speed: { min: 50, max: 130 },
        angle: { min: 0, max: 360 },
        rotate: { start: 0, end: 360 },
        scale: { start: 1.3, end: 0 },
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 48,
      })
      .setDepth(6);
  }

  private cx = (i: number): number => (i % this.layout!.w) * TILE + TILE / 2;
  private cy = (i: number): number => Math.floor(i / this.layout!.w) * TILE + TILE / 2;

  /** Builds the level's tilemap and puts every piece at its start; pots already home sprout. */
  load(state: State): void {
    this.stop();
    this.map?.destroy();
    const l = (this.layout = state.layout);
    const data: number[][] = [];
    for (let y = 0; y < l.h; y++) {
      const row: number[] = [];
      for (let x = 0; x < l.w; x++) {
        const i = y * l.w + x;
        row.push(l.wall[i] ? T_WALL : l.target[i] ? T_SUN : l.floor[i] ? T_FLOOR : -1);
      }
      data.push(row);
    }
    this.map = this.scene.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tiles = this.map.addTilesetImage(TILE_KEY, TILE_KEY, TILE, TILE, 0, 0);
    this.map.createLayer(0, tiles!, 0, 0)?.setLighting(true);
    this.rect = { x: 0, y: 0, width: l.w * TILE, height: l.h * TILE };
    this.ground.setPosition(this.rect.width / 2, this.rect.height / 2);
    let t = 0;
    l.target.forEach((isTarget, i) => {
      if (!isTarget) return;
      this.lights[t++]!.setPosition(this.cx(i), this.cy(i)).setIntensity(1.15);
    });
    this.count = t;
    for (; t < this.lights.length; t++) this.lights[t]!.setIntensity(0);
    this.place(state);
  }

  /** Snaps everything to `state` with no motion. */
  place(state: State): void {
    this.stop();
    this.gardener.setPosition(this.cx(state.player), this.cy(state.player)).setScale(1);
    this.lights.forEach((l, i) => l.setIntensity(i < this.count ? 1.15 : 0).setRadius(120));
    this.pots.forEach((p, i) => {
      const cell = state.pots[i];
      p.setVisible(cell !== undefined).setAngle(0).setScale(1);
      if (cell !== undefined) p.setPosition(this.cx(cell), this.cy(cell));
      this.setSprout(i, cell !== undefined && state.layout.target[cell] === true, false);
    });
  }

  /** Ends every glide where it was going; the caller then places the state it wants. */
  stop(): void {
    this.scene.tweens.killTweensOf([this.gardener, ...this.pots, ...this.sprouts, ...this.lights]);
  }

  private setSprout(i: number, on: boolean, animate: boolean): void {
    const s = this.sprouts[i]!;
    if (this.sprouted[i] === on && s.visible === on) return;
    this.sprouted[i] = on;
    this.scene.tweens.killTweensOf(s);
    if (!on) {
      if (!animate) s.setVisible(false);
      else this.scene.tweens.add({ targets: s, scale: 0, duration: 140, onComplete: () => s.setVisible(false) });
      return;
    }
    const pot = this.pots[i]!;
    s.setPosition(pot.x, pot.y).setVisible(true);
    if (!animate) return void s.setScale(1);
    s.setScale(0).setAngle(-25);
    this.scene.tweens.add({ targets: s, scale: 1, angle: 0, duration: 520, ease: 'Back.easeOut' });
    this.leaves.explode(12, pot.x, pot.y);
    const light = this.lights[this.homeLight(pot)];
    if (light) {
      light.intensity = 1.15;
      this.scene.tweens.add({ targets: light, intensity: 2.2, duration: 260, yoyo: true, hold: 120 });
    }
  }

  /** Index of the light that sits on the target under `pot` (they are filled in target order). */
  private homeLight(pot: Phaser.GameObjects.Image): number {
    const l = this.layout!;
    let n = 0;
    for (let i = 0; i < l.target.length; i++) {
      if (!l.target[i]) continue;
      if (Math.abs(this.cx(i) - pot.x) < 1 && Math.abs(this.cy(i) - pot.y) < 1) return n;
      n++;
    }
    return this.count;
  }

  /**
   * Glides to `to`: the gardener always, and one pot when `pot` is given. `face` turns the
   * gardener; `done` runs when the glide ends. Pots wobble as they move and sprout on arrival.
   */
  glide(to: State, pot: { i: number; cell: number } | null, face: Dir | null, ms: number, done: () => void): void {
    const tw = this.scene.tweens;
    const g = this.gardener;
    if (face) g.setAngle(ANGLE[face]);
    tw.add({ targets: g, x: this.cx(to.player), y: this.cy(to.player), duration: ms, ease: 'Sine.easeInOut', onComplete: done });
    tw.add({ targets: g, scaleX: 1.1, scaleY: 0.92, duration: ms / 2, yoyo: true, ease: 'Sine.easeOut' });
    if (!pot) return;
    const p = this.pots[pot.i]!;
    this.setSprout(pot.i, false, true);
    tw.add({
      targets: p,
      x: this.cx(pot.cell),
      y: this.cy(pot.cell),
      duration: ms,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        const hit = this.layout!.target[pot.cell] === true;
        this.setSprout(pot.i, hit, true);
      },
    });
    p.setAngle(-9);
    tw.add({ targets: p, angle: 0, duration: ms * 3.2, ease: 'Elastic.easeOut', easeParams: [1, 0.35] });
    tw.add({ targets: p, scaleX: 1.08, scaleY: 0.94, duration: ms / 2, yoyo: true });
  }

  /** A short shove against a wall or a stuck pot. */
  bump(dir: Dir): void {
    const dx = dir === 'L' ? -1 : dir === 'R' ? 1 : 0;
    const dy = dir === 'U' ? -1 : dir === 'D' ? 1 : 0;
    const g = this.gardener;
    this.gardener.setAngle(ANGLE[dir]);
    this.scene.tweens.add({ targets: g, x: g.x + dx * 4, y: g.y + dy * 4, duration: 60, yoyo: true });
  }

  /** The level is done: every light swells once. */
  celebrate(): void {
    this.lights.forEach((l, i) => {
      if (i < this.count) this.scene.tweens.add({ targets: l, intensity: 2.6, radius: 190, duration: 500, yoyo: true });
    });
  }

  /** Sprouts ride on their pots while the pots glide. */
  follow(): void {
    this.sprouts.forEach((s, i) => {
      if (s.visible) s.setPosition(this.pots[i]!.x, this.pots[i]!.y);
    });
  }
}
