// The lit gallery: normal-mapped tilemap, the artworks, the skylight, exhibit lamps and the lasers
import * as Phaser from 'phaser';
import { isSolid, type Cell } from './grid.ts';
import { LEVELS, MOST_LAMPS, type Level } from './levels.ts';
import { laserCells, laserOn } from './patrol.ts';
import { PALETTE, T_FLOOR_A, T_FLOOR_B, T_WALL, TILE, TILE_KEY } from './textures.ts';

const MOST_ART = LEVELS.reduce((m, l) => Math.max(m, l.artworks.length), 0);
const px = (c: Cell): { x: number; y: number } => ({ x: (c.x + 0.5) * TILE, y: (c.y + 0.5) * TILE });

export class Gallery {
  rect = { x: 0, y: 0, width: TILE, height: TILE };
  private readonly scene: Phaser.Scene;
  private readonly ground: Phaser.GameObjects.TileSprite;
  private readonly art: Phaser.GameObjects.Image[] = [];
  private readonly rings: Phaser.GameObjects.Image[] = [];
  private readonly lamps: Phaser.GameObjects.Image[] = [];
  private readonly lampLights: Phaser.GameObjects.Light[] = [];
  private readonly sky: Phaser.GameObjects.Image;
  private readonly skyLight: Phaser.GameObjects.Light;
  private readonly beams: Phaser.GameObjects.Graphics;
  private readonly sparks: Phaser.GameObjects.Particles.ParticleEmitter;
  private map: Phaser.Tilemaps.Tilemap | null = null;
  private level: Level | null = null;
  private readonly preview: boolean;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.scene = scene;
    this.preview = preview;
    this.ground = scene.add.tileSprite(0, 0, 3600, 3600, 'ah-ground').setDepth(-10);
    this.sky = scene.add.image(0, 0, 'ah-sky').setDepth(1);
    this.skyLight = scene.lights.addLight(0, 0, 120, PALETTE.sky, 0, 18);
    for (let i = 0; i < MOST_ART; i++) {
      this.rings.push(scene.add.image(0, 0, 'ah-ring').setDepth(1).setBlendMode(Phaser.BlendModes.ADD));
      this.art.push(scene.add.image(0, 0, 'ah-art').setDepth(3));
      scene.tweens.add({ targets: this.rings[i], scale: { from: 0.8, to: 1.15 }, alpha: { from: 0.55, to: 1 }, duration: 800, yoyo: true, repeat: -1, delay: i * 260, ease: 'Sine.easeInOut' });
    }
    for (let i = 0; i < MOST_LAMPS; i++) {
      this.lamps.push(scene.add.image(0, 0, 'ah-lamp').setDepth(1));
      this.lampLights.push(scene.lights.addLight(0, 0, 130, PALETTE.lamp, 0, 16));
    }
    this.beams = scene.add.graphics().setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    this.sparks = scene.add
      .particles(0, 0, 'ah-spark', {
        emitting: false,
        lifespan: { min: 300, max: 650 },
        speed: { min: 40, max: 120 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: PALETTE.brass,
        blendMode: 'ADD',
        maxAliveParticles: 40,
      })
      .setDepth(6);
  }

  load(level: Level): void {
    this.level = level;
    const g = level.grid;
    this.map?.destroy();
    const data: number[][] = [];
    for (let y = 0; y < g.h; y++) {
      const row: number[] = [];
      for (let x = 0; x < g.w; x++) row.push(g.solid[y * g.w + x] ? T_WALL : (x + y) % 2 ? T_FLOOR_B : T_FLOOR_A);
      data.push(row);
    }
    this.map = this.scene.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tiles = this.map.addTilesetImage(TILE_KEY, TILE_KEY, TILE, TILE, 0, 0);
    this.map.createLayer(0, tiles!, 0, 0)?.setLighting(true);
    this.rect = { x: 0, y: 0, width: g.w * TILE, height: g.h * TILE };
    this.ground.setPosition(this.rect.width / 2, this.rect.height / 2);
    this.art.forEach((a, i) => {
      const c = level.artworks[i];
      this.scene.tweens.killTweensOf(a);
      a.setVisible(!!c).setScale(1).setAlpha(1);
      this.rings[i]!.setVisible(!!c);
      if (c) {
        a.setPosition(px(c).x, px(c).y);
        this.rings[i]!.setPosition(px(c).x, px(c).y);
      }
    });
    this.lamps.forEach((l, i) => {
      const c = level.lamps[i];
      l.setVisible(!!c);
      this.lampLights[i]!.setVisible(!!c && !this.preview).setIntensity(c && !this.preview ? 2 : 0);
      if (c) {
        l.setPosition(px(c).x, px(c).y);
        this.lampLights[i]!.setPosition(px(c).x, px(c).y);
      }
    });
    this.sky.setPosition(px(level.exit).x, px(level.exit).y);
    this.skyLight.setPosition(px(level.exit).x, px(level.exit).y);
    this.openExit(false, false);
  }

  /** The thief lifts artwork `i`: it floats up, fades and throws gold sparks. */
  take(i: number): void {
    const a = this.art[i]!;
    this.rings[i]!.setVisible(false);
    this.sparks.explode(14, a.x, a.y);
    this.scene.tweens.add({ targets: a, y: a.y - 14, scale: 1.5, alpha: 0, duration: 380, ease: 'Cubic.easeOut', onComplete: () => a.setVisible(false) });
  }

  /** The skylight wakes (all artworks taken) or sleeps. */
  openExit(open: boolean, animate = true): void {
    this.scene.tweens.killTweensOf(this.sky);
    const to = open ? 1 : 0.4;
    if (animate) this.scene.tweens.add({ targets: this.sky, alpha: to, duration: 350 });
    else this.sky.setAlpha(to);
    this.skyLight.setIntensity(open ? 2.2 : 0.3);
    this.sky.setTint(open ? 0xffffff : 0x8d93b3);
  }

  /** Where a lit laser crosses its tiles, in pixels. */
  private beamOf(i: number): [number, number, number, number] {
    const l = this.level!.lasers[i]!;
    const cells = laserCells(l);
    const a = px({ x: cells[0]![0], y: cells[0]![1] });
    const b = px({ x: cells[cells.length - 1]![0], y: cells[cells.length - 1]![1] });
    const h = TILE / 2;
    if (cells.length > 1) {
      const dx = Math.sign(b.x - a.x) * h;
      const dy = Math.sign(b.y - a.y) * h;
      return [a.x - dx, a.y - dy, b.x + dx, b.y + dy];
    }
    const g = this.level!.grid;
    const [cx, cy] = cells[0]!;
    const vertical = isSolid(g, cx, cy - 1) && isSolid(g, cx, cy + 1);
    return vertical ? [a.x, a.y - h, a.x, a.y + h] : [a.x - h, a.y, a.x + h, a.y];
  }

  /** Draws every laser for the level clock `t`: a faint warning flicker just before it fires. */
  update(t: number): void {
    const level = this.level;
    if (!level) return;
    const g = this.beams.clear();
    level.lasers.forEach((l, i) => {
      const [x1, y1, x2, y2] = this.beamOf(i);
      const on = laserOn(l, t);
      const warn = !on && laserOn(l, t + 380);
      g.fillStyle(0xff4f5e, 0.9);
      g.fillCircle(x1, y1, 2.5);
      g.fillCircle(x2, y2, 2.5);
      if (!on && !warn) return;
      const flick = warn ? 0.12 + 0.2 * (Math.sin(t / 22) > 0 ? 1 : 0) : 1;
      g.lineStyle(7, 0xff2f45, 0.22 * flick).lineBetween(x1, y1, x2, y2);
      g.lineStyle(2.2, 0xffd0d6, 0.95 * flick).lineBetween(x1, y1, x2, y2);
    });
  }
}
