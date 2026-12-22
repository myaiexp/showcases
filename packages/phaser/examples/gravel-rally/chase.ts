// Gravel Rally cameras: rotating chase camera and corner minimap
import * as Phaser from 'phaser';
import { speedOf, type Car } from './car.ts';
import type { Pose } from './ghost.ts';
import { angleDiff } from './angle.ts';
import { LIMIT, type Track } from './track.ts';
import type { Rect, Screen } from '../../shared/game/view.ts';

/** The world height (px) the short side of the screen shows. */
const VIEW = 520;

export class Chase {
  readonly mini: Phaser.Cameras.Scene2D.Camera;
  private main: Phaser.Cameras.Scene2D.Camera;
  private map: Phaser.GameObjects.Graphics;
  private carDot: Phaser.GameObjects.Arc;
  private ghostDot: Phaser.GameObjects.Arc;
  private track: Track;
  private preview: boolean;
  private base = 1;
  private zoom = 1;
  private angle = 0;
  private cx = 0;
  private cy = 0;

  constructor(scene: Phaser.Scene, track: Track, preview: boolean) {
    this.track = track;
    this.preview = preview;
    this.main = scene.cameras.main;
    this.mini = scene.cameras.add(0, 0, 10, 10).setName('minimap').setBackgroundColor('rgba(12,16,10,0.7)');
    this.map = scene.add.graphics().setDepth(30);
    this.carDot = scene.add.circle(0, 0, 10, 0xff4a3c).setDepth(32).setStrokeStyle(3, 0xffffff);
    this.ghostDot = scene.add.circle(0, 0, 8, 0x8ff0ff).setDepth(31).setVisible(false);
    this.main.ignore([this.map, this.carDot, this.ghostDot]);
  }

  /** Hides world objects from the minimap, which draws only the outline and the two dots. */
  hideFromMini(objs: Phaser.GameObjects.GameObject[]): void {
    this.mini.ignore(objs);
  }

  /** Sizes both cameras for a screen (CSS px in `s`); returns the minimap's box in CSS px. */
  layout(s: Screen): Rect {
    const short = Math.min(s.width, s.height);
    this.base = Math.min(short / VIEW, this.preview ? 1 : 1.15) * s.res;
    this.zoom = this.base;
    const b = this.track.bounds;
    const bw = b.maxX - b.minX + LIMIT;
    const bh = b.maxY - b.minY + LIMIT;
    const pad = this.preview ? 6 : 10;
    const mw = Math.round(Math.max(88, Math.min(this.preview ? 120 : 190, s.width * 0.34)));
    const mh = Math.round(Math.min(mw * (bh / bw), s.height * 0.3));
    const w = Math.round(Math.min(mw, mh * (bw / bh)));
    const box = { x: s.width - w - pad, y: pad, width: w, height: mh };
    this.mini.setViewport(box.x * s.res, box.y * s.res, box.width * s.res, box.height * s.res);
    const z = Math.min((box.width * s.res) / bw, (box.height * s.res) / bh) * 0.94;
    this.mini.setZoom(z).centerOn((b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2);
    this.drawMap(z);
    return box;
  }

  private drawMap(zoom: number): void {
    const t = this.track;
    const g = this.map.clear();
    const line = (from: number, to: number, w: number, color: number): void => {
      g.lineStyle(w, color, 1);
      g.beginPath();
      for (let i = from; i <= to; i += 3) {
        const k = ((i % t.n) + t.n) % t.n;
        if (i === from) g.moveTo(t.x[k]!, t.y[k]!);
        else g.lineTo(t.x[k]!, t.y[k]!);
      }
      g.strokePath();
    };
    line(0, t.n, 9 / zoom, 0x2a3320);
    line(0, t.n, 6 / zoom, 0xd8b884);
    for (const [from, to] of t.tarmac) line(Math.round(from / t.step), Math.round(to / t.step), 4.5 / zoom, 0x666d78);
    const g0 = t.gates[0]!;
    g.lineStyle(3 / zoom, 0xffffff, 1);
    g.lineBetween(g0.x - Math.sin(g0.a) * 70, g0.y + Math.cos(g0.a) * 70, g0.x + Math.sin(g0.a) * 70, g0.y - Math.cos(g0.a) * 70);
    this.carDot.setRadius(4.5 / zoom).setStrokeStyle(1.6 / zoom, 0xffffff);
    this.ghostDot.setRadius(3.6 / zoom);
  }

  /** Puts the camera straight behind the car (a new round). */
  snap(c: Car): void {
    this.angle = c.a;
    this.zoom = this.base;
    this.aim(c);
  }

  /** Follows the car: up on the screen is where it points, smoothed, the car low in the view. */
  follow(c: Car, dt: number): void {
    this.angle += angleDiff(this.angle, c.a) * (1 - Math.exp(-dt / 0.17));
    const target = this.base * (1 - 0.13 * Math.min(1, speedOf(c) / 420));
    this.zoom += (target - this.zoom) * (1 - Math.exp(-dt * 2.2));
    this.aim(c);
  }

  private aim(c: Car): void {
    const cam = this.main;
    cam.setZoom(this.zoom).setRotation(-Math.PI / 2 - this.angle);
    const ahead = (cam.height / this.zoom) * 0.17;
    this.cx = c.x + Math.cos(this.angle) * ahead;
    this.cy = c.y + Math.sin(this.angle) * ahead;
    cam.centerOn(this.cx, this.cy);
  }

  dots(c: Car, ghost: Pose | null): void {
    this.carDot.setPosition(c.x, c.y);
    if (ghost) this.ghostDot.setPosition(ghost.x, ghost.y).setVisible(true);
    else this.ghostDot.setVisible(false);
  }

  /** How far from the camera centre the view reaches in world px (for hiding far forest). */
  reach(): number {
    return Math.hypot(this.main.width, this.main.height) / 2 / this.zoom;
  }

  centre(): { x: number; y: number } {
    return { x: this.cx, y: this.cy };
  }
}
