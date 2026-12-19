// Tile containers (a creature and its special overlay) and the pool they are drawn from
import type * as Phaser from 'phaser';
import { H, W, type Special } from './board.ts';
import { TILE } from './consts.ts';

export interface Tile {
  box: Phaser.GameObjects.Container;
  img: Phaser.GameObjects.Image;
  sp: Phaser.GameObjects.Image;
  kind: number;
  special: Special;
  phase: number;
  live: boolean;
}

export const cellX = (i: number): number => (i % W) * TILE + TILE / 2;
export const cellY = (i: number): number => Math.floor(i / W) * TILE + TILE / 2;

const SCALE = 0.68;

/** Containers made once at boot: the board holds 64 and a cascade's refill needs up to 64 more. */
export class TilePool {
  readonly all: Tile[] = [];
  private free: Tile[] = [];

  constructor(scene: Phaser.Scene, size = W * H * 2 + 8) {
    for (let n = 0; n < size; n++) {
      const img = scene.add.image(0, 0, 'reef-c0').setScale(SCALE);
      const sp = scene.add.image(0, 0, 'reef-row').setScale(SCALE).setVisible(false);
      const box = scene.add.container(0, 0, [img, sp]).setDepth(3).setVisible(false);
      const tile: Tile = { box, img, sp, kind: 0, special: 'none', phase: n * 1.7, live: false };
      this.all.push(tile);
      this.free.push(tile);
    }
  }

  get(kind: number, special: Special, x: number, y: number): Tile {
    const t = this.free.pop() ?? this.all.find((a) => !a.live)!;
    t.live = true;
    t.box.setPosition(x, y).setScale(1).setAlpha(1).setAngle(0).setVisible(true);
    setKind(t, kind, special);
    return t;
  }

  put(t: Tile): void {
    if (!t.live) return;
    t.live = false;
    t.box.setVisible(false);
    this.free.push(t);
  }

  /** Returns every tile to the pool, stopping tweens aimed at them first. */
  putAll(scene: Phaser.Scene): void {
    for (const t of this.all) {
      scene.tweens.killTweensOf(t.box);
      this.put(t);
    }
  }

  /** Idle life: each creature bobs, whirls spin, bombs and currents pulse. */
  tick(time: number): void {
    for (const t of this.all) {
      if (!t.live) continue;
      t.img.y = Math.sin(time / 520 + t.phase) * 1.8;
      if (t.special === 'whirl') t.sp.rotation = time / 450;
      else if (t.special !== 'none') t.sp.setScale(SCALE * (1 + Math.sin(time / 260 + t.phase) * 0.06));
    }
  }
}

export function setKind(t: Tile, kind: number, special: Special): void {
  t.kind = kind;
  t.special = special;
  t.img.setTexture(`reef-c${kind}`);
  t.sp.setVisible(special !== 'none').setRotation(0);
  if (special !== 'none') t.sp.setTexture(`reef-${special}`);
}
