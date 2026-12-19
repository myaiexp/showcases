// Hedgerow's beetles: a bounded pool of Arcade images that walk the path by distance, so slows and pushes stay exact
import * as Phaser from 'phaser';
import type { Pt } from './garden.ts';
import { pointAt, type Track } from './track.ts';
import { BUGS, type BugKind, type Spawn } from './waves.ts';
import { BUG_SIZE, bugKey, K } from './textures.ts';

export const POOL = 40;
const BAR_W = 24;

export class Bug extends Phaser.Physics.Arcade.Image {
  kind: BugKind = 'leaf';
  hp = 0;
  maxHp = 1;
  /** Distance walked along the path, px. */
  s = 0;
  speed = 0;
  /** Speed this frame after slows, px/s (what a shot leads by). */
  eff = 0;
  armour = 0;
  reward = 0;
  bite = 1;
  slowed = false;
  flash = 0;
  wob = 0;
}

/** A honey pot's circle as the beetles see it. */
export interface Puddle {
  x: number;
  y: number;
  r: number;
  slow: number;
}

export class Bugs {
  readonly group: Phaser.Physics.Arcade.Group;
  readonly list: Bug[] = [];
  private bars: Phaser.GameObjects.Graphics;
  private tmp: Pt = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    this.group = scene.physics.add.group();
    for (let i = 0; i < POOL; i++) {
      const b = new Bug(scene, -999, -999, bugKey('leaf'));
      b.wob = i * 1.7;
      scene.add.existing(b);
      this.group.add(b);
      b.setScale(1 / K).setDepth(20);
      b.disableBody(true, true);
      this.list.push(b);
    }
    this.bars = scene.add.graphics().setDepth(24);
  }

  /** Brings a beetle off the pool at the path's start; false when the pool is empty. */
  spawn(sp: Spawn, track: Track): boolean {
    const b = this.list.find((x) => !x.active);
    if (!b) return false;
    const t = BUGS[sp.kind];
    const size = BUG_SIZE[sp.kind];
    Object.assign(b, { kind: sp.kind, hp: sp.hp, maxHp: sp.hp, s: 0, speed: sp.speed, armour: t.armour, reward: t.reward, bite: t.bite, slowed: false, flash: 0 });
    pointAt(track, 0, this.tmp);
    b.setTexture(bugKey(sp.kind)).setOrigin(17 / size.w, 0.5).setScale(1 / K);
    b.enableBody(true, this.tmp.x, this.tmp.y, true, true);
    b.clearTint().setAlpha(1);
    (b.body as Phaser.Physics.Arcade.Body).setCircle(size.r * K, (17 - size.r) * K, (15 - size.r) * K);
    return true;
  }

  get alive(): number {
    let n = 0;
    for (const b of this.list) if (b.active) n++;
    return n;
  }

  clear(): void {
    for (const b of this.list) b.disableBody(true, true);
    this.bars.clear();
  }

  /**
   * Walks every beetle `dt` game seconds along the track under the strongest honey slow it stands
   * in; `onReach` gets one that arrived at the patch (and is freed).
   */
  update(dt: number, time: number, track: Track, puddles: Puddle[], onReach: (b: Bug) => void): void {
    const g = this.bars.clear();
    for (const b of this.list) {
      if (!b.active) continue;
      pointAt(track, b.s, this.tmp);
      let f = 1;
      for (const p of puddles) if ((p.x - this.tmp.x) ** 2 + (p.y - this.tmp.y) ** 2 <= p.r * p.r) f = Math.min(f, p.slow);
      b.eff = b.speed * f;
      b.s += b.eff * dt;
      if (b.s >= track.length) {
        onReach(b);
        b.disableBody(true, true);
        continue;
      }
      const heading = pointAt(track, b.s, this.tmp);
      b.setPosition(this.tmp.x, this.tmp.y);
      b.rotation = heading + Math.sin(time * 0.014 * (b.speed / 40 + 1) + b.wob) * 0.09;
      if ((f < 1) !== b.slowed) {
        b.slowed = f < 1;
        if (b.slowed) b.setTint(0xffd27a);
        else b.clearTint();
      }
      b.flash = Math.max(0, b.flash - dt);
      b.setAlpha(b.flash > 0 ? 0.55 : 1);
      if (b.hp < b.maxHp) {
        const w = BAR_W * (b.armour ? 1.2 : 1);
        const y = b.y - 20;
        g.fillStyle(0x1a2616, 0.85).fillRoundedRect(b.x - w / 2 - 1, y - 1, w + 2, 6, 2);
        g.fillStyle(b.hp / b.maxHp > 0.4 ? 0x8fd16a : 0xff7a8a, 1).fillRoundedRect(b.x - w / 2, y, Math.max(2, (w * b.hp) / b.maxHp), 4, 2);
      }
    }
  }

  /** Pushes every beetle within `r` of (x, y) back `d` px; returns how many moved. */
  pushBack(x: number, y: number, r: number, d: number, track: Track): number {
    let n = 0;
    for (const b of this.list) {
      if (!b.active) continue;
      pointAt(track, b.s, this.tmp);
      if ((this.tmp.x - x) ** 2 + (this.tmp.y - y) ** 2 > r * r) continue;
      b.s = Math.max(0, b.s - d);
      n++;
    }
    return n;
  }
}
