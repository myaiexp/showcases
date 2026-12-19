// Crystals, oil lamps and the lift: glowing sprites, with a small pool of lights for the nearest of them
import * as Phaser from 'phaser';
import { CRYSTALS, type Cave } from './cave.ts';
import { PALETTE } from './textures.ts';
import { LAMP_STOCK, TILE } from './rules.ts';
import type { Cell } from './reach.ts';

const MAX_LAMPS = 6;
const CRYSTAL_LIGHTS = 4;
const LAMP_LIGHTS = 3;

interface Glowing {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  x: number;
  y: number;
}

export interface Crystal extends Glowing {
  tint: number;
  got: boolean;
}

export interface Lamp extends Glowing {
  stock: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const px = (c: Cell): { x: number; y: number } => ({ x: (c.x + 0.5) * TILE, y: (c.y + 0.5) * TILE });

export class Items {
  readonly crystals: Crystal[] = [];
  readonly lamps: Lamp[] = [];
  private readonly lift: Glowing;
  private readonly crystalLights: Phaser.GameObjects.Light[] = [];
  private readonly lampLights: Phaser.GameObjects.Light[] = [];
  private readonly orderC: number[] = [];
  private readonly orderL: number[] = [];
  private readonly dist: number[] = [];
  private liftOpen = false;
  lampCount = 0;

  constructor(scene: Phaser.Scene) {
    const make = (key: string, tint: number, depth: number): Glowing => ({
      glow: scene.add.image(0, 0, 'lc-glow').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setDepth(depth - 0.1),
      sprite: scene.add.image(0, 0, key).setOrigin(0.5, 1).setDepth(depth),
      x: 0,
      y: 0,
    });
    for (let i = 0; i < CRYSTALS; i++) {
      const tint = PALETTE.crystals[i % 4]!;
      this.crystals.push({ ...make(`lc-crystal-${i % 4}`, tint, 3), tint, got: false });
      scene.tweens.add({ targets: this.crystals[i]!.sprite, scale: { from: 0.94, to: 1.06 }, duration: 900 + i * 70, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    for (let i = 0; i < MAX_LAMPS; i++) this.lamps.push({ ...make('lc-lamp', PALETTE.oil, 3), stock: 0 });
    this.lift = make('lc-lift', PALETTE.lift, 2);
    for (let i = 0; i < CRYSTAL_LIGHTS; i++) this.crystalLights.push(scene.lights.addLight(0, 0, 70, 0xffffff, 0, 10).setVisible(false));
    for (let i = 0; i < LAMP_LIGHTS; i++) this.lampLights.push(scene.lights.addLight(0, 0, 150, PALETTE.oil, 0, 18).setVisible(false));
    for (let i = 0; i < CRYSTALS; i++) this.orderC.push(i);
    for (let i = 0; i < MAX_LAMPS; i++) this.orderL.push(i);
    this.dist = Array.from({ length: Math.max(CRYSTALS, MAX_LAMPS) }, () => 0);
  }

  get liftCell(): { x: number; y: number } {
    return { x: this.lift.x, y: this.lift.y };
  }

  load(cave: Cave): void {
    const put = (g: Glowing, c: Cell): void => {
      const p = px(c);
      g.x = p.x;
      g.y = p.y;
      g.sprite.setPosition(p.x, (c.y + 1) * TILE - 1).setVisible(true);
      g.glow.setPosition(p.x, p.y).setVisible(true);
    };
    this.crystals.forEach((k, i) => {
      k.got = false;
      put(k, cave.crystals[i]!);
      k.sprite.setScale(1).setAlpha(1);
      k.glow.setScale(0.9).setAlpha(0.6);
    });
    this.lamps.forEach((l, i) => {
      const c = cave.lamps[i];
      l.sprite.setVisible(!!c);
      l.glow.setVisible(!!c);
      l.stock = c ? LAMP_STOCK : 0;
      if (c) put(l, c);
    });
    this.lampCount = cave.lamps.length;
    put(this.lift, cave.lift);
    this.lift.sprite.setOrigin(0.5, 1);
    this.setOpen(false);
  }

  setOpen(open: boolean): void {
    this.liftOpen = open;
    this.lift.sprite.setTint(open ? 0xffffff : 0x7d86a0);
    this.lift.glow.setScale(open ? 1.7 : 0.9);
  }

  /** Takes the crystal within reach of (x, y), if any; returns it. */
  take(x: number, y: number): Crystal | null {
    for (const k of this.crystals) {
      if (!k.got && Math.abs(k.x - x) < 15 && Math.abs(k.y - y) < 20) {
        k.got = true;
        k.sprite.setVisible(false);
        k.glow.setVisible(false);
        return k;
      }
    }
    return null;
  }

  /** The lamp beside (x, y) with oil left, if any. */
  lampAt(x: number, y: number): Lamp | null {
    for (let i = 0; i < this.lampCount; i++) {
      const l = this.lamps[i]!;
      if (l.stock > 0 && Math.abs(l.x - x) < 22 && Math.abs(l.y - y) < 26) return l;
    }
    return null;
  }

  /** Fades things in as the lantern reaches them and lends its lights to the nearest few. */
  update(x: number, y: number, radius: number, now: number): void {
    const reach = (px0: number, py0: number, floor: number): number =>
      floor + (1 - floor) * clamp01((radius * 1.15 - Math.hypot(px0 - x, py0 - y)) / (radius * 0.45));
    for (const k of this.crystals) {
      if (k.got) continue;
      const a = reach(k.x, k.y, 0.1);
      k.sprite.setAlpha(a);
      k.glow.setAlpha(0.15 + 0.5 * a);
    }
    for (let i = 0; i < this.lampCount; i++) {
      const l = this.lamps[i]!;
      const f = l.stock / LAMP_STOCK;
      l.sprite.setAlpha(0.45 + 0.55 * clamp01(f * 4)).setTint(f > 0 ? 0xffffff : 0x59607a);
      l.glow.setAlpha(f > 0 ? 0.45 + 0.1 * Math.sin(now / 230 + i) : 0).setScale(0.8 + 0.7 * f);
    }
    const open = this.liftOpen;
    this.lift.glow.setAlpha(open ? 0.6 + 0.25 * Math.sin(now / 180) : 0.1);
    this.lift.sprite.setAlpha(open ? 1 : 0.5 + 0.5 * reach(this.lift.x, this.lift.y, 0.2));
    this.assign(this.orderC, this.crystals.length, this.crystalLights, (i) => this.crystals[i]!, (i) => !this.crystals[i]!.got, 230, x, y, (l, i) => {
      l.setColor(this.crystals[i]!.tint).setRadius(74).setIntensity(1.5 + 0.2 * Math.sin(now / 200 + i));
    });
    this.assign(this.orderL, this.lampCount, this.lampLights, (i) => this.lamps[i]!, (i) => this.lamps[i]!.stock > 0, 330, x, y, (l, i) => {
      l.setColor(PALETTE.oil).setRadius(80 + 90 * (this.lamps[i]!.stock / LAMP_STOCK)).setIntensity(1.9);
    });
  }

  private assign(
    idx: number[],
    n: number,
    lights: Phaser.GameObjects.Light[],
    at: (i: number) => { x: number; y: number },
    live: (i: number) => boolean,
    range: number,
    x: number,
    y: number,
    set: (l: Phaser.GameObjects.Light, i: number) => void,
  ): void {
    for (let i = 0; i < idx.length; i++) {
      idx[i] = i;
      this.dist[i] = i < n && live(i) ? Math.hypot(at(i).x - x, at(i).y - y) : Infinity;
    }
    // Sorted in place: nothing is allocated per frame.
    idx.sort((a, b) => this.dist[a]! - this.dist[b]!);
    lights.forEach((l, k) => {
      const i = idx[k];
      const on = i !== undefined && this.dist[i]! < range;
      l.setVisible(on).setIntensity(on ? l.intensity : 0);
      if (on) {
        l.setPosition(at(i).x, at(i).y);
        set(l, i);
      }
    });
  }
}
