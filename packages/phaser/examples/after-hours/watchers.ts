// Guards and cameras on screen: sprites, cone lights, and the true visible area ray-cast as a soft polygon
import * as Phaser from 'phaser';
import { MOST_WATCHERS, type Level } from './levels.ts';
import { PALETTE, TILE } from './textures.ts';
import { visibilityPolygon, type Watcher } from './vision.ts';

const SPEC = {
  guard: { colour: PALETTE.flash, intensity: 3.4 },
  camera: { colour: PALETTE.cam, intensity: 2.4 },
};

/** The cone light spans a touch more than the true wedge so its soft edge fades just outside it. */
const INNER = 0.62;
const OUTER = 1.06;

export class Watchers {
  private readonly scene: Phaser.Scene;
  private readonly fan: Phaser.GameObjects.Graphics;
  private readonly lights: Phaser.GameObjects.Light[] = [];
  private readonly guards: Phaser.GameObjects.Image[] = [];
  private readonly cams: Phaser.GameObjects.Image[] = [];
  private readonly layers: number[];
  private level: Level | null = null;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.scene = scene;
    this.layers = preview ? [1, 0.55] : [1, 0.74, 0.48, 0.22];
    this.fan = scene.add.graphics().setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
    for (let i = 0; i < MOST_WATCHERS; i++) {
      this.lights.push(scene.lights.addConeLight(0, 0, 100, PALETTE.flash, 0, 0, 0.8, 1, 26).setVisible(false));
      this.guards.push(scene.add.image(0, 0, 'ah-guard').setOrigin(0.44, 0.5).setDepth(4).setVisible(false));
      this.cams.push(scene.add.image(0, 0, 'ah-cam').setOrigin(0.4, 0.5).setDepth(4).setVisible(false));
    }
  }

  load(level: Level): void {
    this.level = level;
    const g = level.guards.length;
    for (let i = 0; i < MOST_WATCHERS; i++) {
      const on = i < g + level.cameras.length;
      const cam = i >= g;
      const spec = cam ? SPEC.camera : SPEC.guard;
      this.lights[i]!.setVisible(on).setColor(spec.colour).setIntensity(on ? spec.intensity : 0);
      this.guards[i]!.setVisible(on && !cam);
      this.cams[i]!.setVisible(on && cam);
    }
  }

  /** `alert` is the index of the watcher that has just spotted the thief, or -1. */
  update(ws: readonly Watcher[], alert: number): void {
    const level = this.level;
    if (!level) return;
    const fan = this.fan.clear();
    const g = level.guards.length;
    ws.forEach((w, i) => {
      const cam = i >= g;
      const red = cam || i === alert;
      const colour = i === alert ? PALETTE.red : cam ? PALETTE.cam : PALETTE.flash;
      const pts = visibilityPolygon(w, level.walls, w.range, { facing: w.facing, fov: w.fov });
      const ox = w.x * TILE;
      const oy = w.y * TILE;
      for (const k of this.layers) {
        fan.fillStyle(colour, (red ? 0.05 : 0.045) * (i === alert ? 2.4 : 1));
        fan.beginPath();
        pts.forEach((p, j) => {
          const x = ox + (p.x * TILE - ox) * k;
          const y = oy + (p.y * TILE - oy) * k;
          if (j === 0) fan.moveTo(x, y);
          else fan.lineTo(x, y);
        });
        fan.closePath();
        fan.fillPath();
      }
      fan.lineStyle(1, colour, i === alert ? 0.5 : 0.08);
      fan.beginPath();
      pts.forEach((p, j) => (j === 0 ? fan.moveTo(p.x * TILE, p.y * TILE) : fan.lineTo(p.x * TILE, p.y * TILE)));
      fan.closePath();
      fan.strokePath();
      this.lights[i]!.setPosition(ox, oy).setRadius(w.range * TILE * 1.08).setCone(w.facing, w.fov * INNER, w.fov * OUTER);
      (cam ? this.cams[i]! : this.guards[i]!).setPosition(ox, oy).setRotation(w.facing);
    });
  }
}
