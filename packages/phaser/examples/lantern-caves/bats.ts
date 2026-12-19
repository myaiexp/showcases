// Bats: they hang asleep until the lantern light reaches them, then swoop; a pool of Arcade bodies
import * as Phaser from 'phaser';
import type { Cave } from './cave.ts';
import { MAX_BATS, TILE } from './rules.ts';

type Mode = 'off' | 'sleep' | 'swoop' | 'flee';

export interface Bat {
  sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  mode: Mode;
  rx: number;
  ry: number;
  t: number;
  phase: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class Bats {
  readonly bats: Bat[] = [];
  private speed = 70;

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < MAX_BATS; i++) {
      const sprite = scene.physics.add.sprite(0, 0, 'lc-bat-1').setDepth(5);
      sprite.body.setAllowGravity(false).setSize(18, 12).setOffset(8, 4);
      sprite.disableBody(true, true);
      this.bats.push({ sprite, mode: 'off', rx: 0, ry: 0, t: 0, phase: i * 1.7 });
    }
  }

  get sprites(): Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] {
    return this.bats.map((b) => b.sprite);
  }

  load(cave: Cave, number: number, count: number): void {
    this.speed = 68 + number * 6;
    this.bats.forEach((b, i) => {
      const c = cave.bats[i];
      if (!c || i >= count) {
        b.mode = 'off';
        b.sprite.disableBody(true, true);
        return;
      }
      b.rx = (c.x + 0.5) * TILE;
      b.ry = c.y * TILE + 10;
      this.sleep(b);
    });
  }

  private sleep(b: Bat): void {
    b.mode = 'sleep';
    b.sprite.enableBody(true, b.rx, b.ry, true, true);
    b.sprite.setVelocity(0, 0).setTexture('lc-bat-1').setFlipY(true).setScale(0.75).setAlpha(0);
  }

  /** Moves every bat; returns the bat that bit the miner this frame (or null). */
  update(x: number, y: number, radius: number, now: number, dt: number, canBite: boolean): Bat | null {
    let bitten: Bat | null = null;
    for (const b of this.bats) {
      if (b.mode === 'off') continue;
      const s = b.sprite;
      const d = Math.hypot(s.x - x, s.y - y);
      s.setAlpha(clamp01((radius * 1.1 - d) / (radius * 0.4)));
      if (b.mode === 'sleep') {
        if (d < radius * 0.8) {
          b.mode = 'swoop';
          b.t = 0;
          s.setFlipY(false).setScale(1);
        }
        continue;
      }
      b.t += dt;
      s.setTexture(Math.floor(now / 110 + b.phase) % 2 ? 'lc-bat-0' : 'lc-bat-1');
      const body = s.body;
      let tx = x;
      let ty = y - 6;
      let speed = this.speed;
      if (b.mode === 'flee') {
        tx = b.rx;
        ty = b.ry;
        speed *= 0.9;
        if (b.t > 1.2 && Math.hypot(s.x - b.rx, s.y - b.ry) < 12) {
          this.sleep(b);
          continue;
        }
      } else if (d > radius * 1.8 + 120 && b.t > 2) {
        b.mode = 'flee';
        b.t = 0;
      }
      const dx = tx - s.x;
      const dy = ty - s.y;
      const len = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(now / 160 + b.phase) * 38;
      const vx = (dx / len) * speed - (dy / len) * wob;
      const vy = (dy / len) * speed + (dx / len) * wob;
      const k = Math.min(1, dt * 4);
      body.setVelocity(body.velocity.x + (vx - body.velocity.x) * k, body.velocity.y + (vy - body.velocity.y) * k);
      s.setFlipX(body.velocity.x < 0);
      if (b.mode === 'swoop' && canBite && !bitten && Math.abs(s.x - x) < 15 && Math.abs(s.y - y) < 17) {
        bitten = b;
        b.mode = 'flee';
        b.t = 0;
        body.setVelocity(s.x < x ? -140 : 140, -110);
      }
    }
    return bitten;
  }
}
