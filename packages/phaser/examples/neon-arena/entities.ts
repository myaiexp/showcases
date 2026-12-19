// The pooled arena bodies: enemies, bolts and pickups (Arcade images, reused across rounds)
import * as Phaser from 'phaser';
import type { Kind } from './waves.ts';
import { COLOR } from './types.ts';

export interface KindSpec {
  tex: string;
  hp: number;
  speed: number;
  r: number;
  score: number;
  color: number;
}

export const KINDS: Record<Kind, KindSpec> = {
  drifter: { tex: 'drifter', hp: 1, speed: 105, r: 15, score: 10, color: COLOR.pink },
  splitter: { tex: 'splitter', hp: 3, speed: 72, r: 23, score: 30, color: COLOR.amber },
  dasher: { tex: 'dasher', hp: 2, speed: 70, r: 17, score: 40, color: COLOR.orange },
  turret: { tex: 'turret', hp: 6, speed: 0, r: 27, score: 120, color: COLOR.violet },
};
/** What a splitter breaks into. */
export const MINI: KindSpec = { tex: 'mini', hp: 1, speed: 165, r: 9, score: 5, color: COLOR.pink };

type Mode = 'seek' | 'wind' | 'dash';
const POP = 0.45;

function arcade(o: Phaser.GameObjects.Image): Phaser.Physics.Arcade.Body {
  return o.body as Phaser.Physics.Arcade.Body;
}

export class Enemy extends Phaser.Physics.Arcade.Image {
  kind: Kind = 'drifter';
  spec: KindSpec = KINDS.drifter;
  mini = false;
  hp = 1;
  age = 0;
  mode: Mode = 'seek';
  modeT = 0;
  fireT = 0;
  /** Seconds left of the white flash after a hit. */
  hurt = 0;
  /** Speed multiplier from the wave number. */
  pace = 1;
  private dirX = 1;
  private dirY = 0;

  /** Harmless while it pops in. */
  get armed(): boolean {
    return this.age > POP;
  }

  /** Whether a dasher is mid-charge (the autopilot treats it as more dangerous). */
  get charging(): boolean {
    return this.mode === 'dash';
  }

  go(kind: Kind, x: number, y: number, mini: boolean, pace: number): void {
    this.kind = kind;
    this.mini = mini;
    this.spec = mini ? MINI : KINDS[kind];
    this.hp = this.spec.hp;
    this.pace = pace;
    this.age = 0;
    this.mode = 'seek';
    this.modeT = 0.8 + Math.random() * 0.8;
    this.fireT = 1.2 + Math.random() * 0.8;
    this.setTexture(this.spec.tex);
    this.enableBody(true, x, y, true, true);
    this.hurt = 0;
    this.setScale(0.4).setAlpha(0.3).clearTint();
    const r = this.spec.r;
    arcade(this).setCircle(r, this.width / 2 - r, this.height / 2 - r).setImmovable(kind === 'turret');
    arcade(this).setVelocity(0, 0);
  }

  step(dt: number, px: number, py: number): void {
    this.age += dt;
    if (this.hurt > 0) {
      this.hurt -= dt;
      if (this.hurt <= 0) this.clearTint();
    }
    const body = arcade(this);
    if (this.age < POP) {
      const k = this.age / POP;
      this.setScale(0.4 + 0.6 * k).setAlpha(0.3 + 0.7 * k);
    } else if (this.alpha < 1) {
      this.setScale(1).setAlpha(1);
    }
    if (this.kind === 'turret') {
      this.rotation += dt * 0.9;
      return;
    }
    const dx = px - this.x;
    const dy = py - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const speed = this.spec.speed * this.pace;
    if (this.kind === 'dasher' && !this.mini) {
      this.modeT -= dt;
      if (this.mode === 'seek') {
        this.steer(body, dx / d, dy / d, speed * 0.8, dt);
        if (this.modeT <= 0 && this.armed) this.begin('wind', 0.7, dx / d, dy / d);
      } else if (this.mode === 'wind') {
        body.setVelocity(body.velocity.x * 0.8, body.velocity.y * 0.8);
        this.setScale(1 + 0.22 * Math.sin(this.age * 38));
        if (this.modeT <= 0) {
          this.setScale(1);
          this.begin('dash', 0.55, this.dirX, this.dirY);
          body.setVelocity(this.dirX * 540 * this.pace, this.dirY * 540 * this.pace);
        }
      } else if (this.modeT <= 0) {
        this.begin('seek', 1.1 + Math.random() * 0.8, 0, 0);
      }
      if (this.mode !== 'wind') this.rotation = Math.atan2(body.velocity.y, body.velocity.x);
      else this.rotation = Math.atan2(this.dirY, this.dirX);
      return;
    }
    this.steer(body, dx / d, dy / d, speed, dt);
    this.rotation = Math.atan2(body.velocity.y, body.velocity.x);
  }

  private begin(mode: Mode, t: number, dx: number, dy: number): void {
    this.mode = mode;
    this.modeT = t;
    if (mode === 'wind') {
      this.dirX = dx;
      this.dirY = dy;
    }
  }

  private steer(body: Phaser.Physics.Arcade.Body, dx: number, dy: number, speed: number, dt: number): void {
    const k = Math.min(1, dt * 2.6);
    body.setVelocity(body.velocity.x + (dx * speed - body.velocity.x) * k, body.velocity.y + (dy * speed - body.velocity.y) * k);
  }
}

/** A player bolt or an enemy bolt: flies straight until it leaves the arena or its life runs out. */
export class Bolt extends Phaser.Physics.Arcade.Image {
  life = 0;

  fire(x: number, y: number, angle: number, speed: number, life: number): void {
    this.enableBody(true, x, y, true, true);
    this.setRotation(angle);
    arcade(this).setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.life = life;
  }
}

export type PickupKind = 'spread' | 'shield';

export class Pickup extends Phaser.Physics.Arcade.Image {
  pick: PickupKind = 'spread';
  life = 0;

  drop(pick: PickupKind, x: number, y: number): void {
    this.pick = pick;
    this.life = 9;
    this.setTexture(pick === 'spread' ? 'pickup-spread' : 'pickup-shield');
    this.enableBody(true, x, y, true, true);
    arcade(this).setCircle(15, this.width / 2 - 15, this.height / 2 - 15);
    this.setScale(0.2).setAlpha(1);
  }
}

export { arcade };

/** A group of `n` inactive images of class `cls`, made once at boot: nothing is created later. */
export function pool<T extends Phaser.Physics.Arcade.Image>(
  scene: Phaser.Scene,
  cls: new (scene: Phaser.Scene, x: number, y: number, texture: string) => T,
  key: string,
  n: number,
  depth: number,
  blend?: Phaser.BlendModes,
): Phaser.Physics.Arcade.Group {
  const group = scene.physics.add.group({ classType: cls, maxSize: n });
  for (let i = 0; i < n; i++) {
    const o = group.create(0, 0, key, undefined, false, false) as T;
    o.setDepth(depth);
    if (blend !== undefined) o.setBlendMode(blend);
    o.disableBody(true, true);
  }
  return group;
}

/** The first idle member of a pool, or null when all are in use. */
export function acquire<T>(group: Phaser.Physics.Arcade.Group): T | null {
  return (group.getFirstDead(false) as T | null) ?? null;
}

/** Retires bolts whose life ran out or that left the arena. */
export function cull(group: Phaser.Physics.Arcade.Group, dt: number, size: number): void {
  for (const o of group.getChildren() as Bolt[]) {
    if (!o.active) continue;
    o.life -= dt;
    if (o.life <= 0 || o.x < -20 || o.y < -20 || o.x > size + 20 || o.y > size + 20) o.disableBody(true, true);
  }
}
