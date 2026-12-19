// Human input: drag or swipe a creature toward a neighbour, tap two neighbours, or keys with a cursor
import * as Phaser from 'phaser';
import { H, W } from './board.ts';
import { BOARD, TILE } from './consts.ts';

/** What a player can ask for this tick. */
export interface Intent {
  swap: [number, number] | null;
}

/** How far a drag must travel, in CSS pixels, before it counts as a swipe. */
export const SWIPE_PX = 14;

const DIRS: Record<string, [number, number]> = { LEFT: [-1, 0], RIGHT: [1, 0], UP: [0, -1], DOWN: [0, 1] };

export class Human {
  /** The creature that is picked up or under the key cursor; null when none. */
  focus: number | null = null;
  picked = false;
  private cursor = (H / 2) * W + W / 2 - 1;
  private pending: [number, number] | null = null;
  private drag: { x: number; y: number; cell: number } | null = null;
  private scene: Phaser.Scene;
  private enabled: () => boolean;
  private res: () => number;

  constructor(scene: Phaser.Scene, enabled: () => boolean, res: () => number) {
    this.scene = scene;
    this.enabled = enabled;
    this.res = res;
    scene.input.on('pointerdown', this.down, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.up, this);
    const kb = scene.input.keyboard;
    if (kb) {
      kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
      kb.on('keydown', this.key, this);
    }
  }

  private cellAt(p: Phaser.Input.Pointer): number {
    const x = Math.floor(p.worldX / TILE);
    const y = Math.floor(p.worldY / TILE);
    return p.worldX < 0 || p.worldY < 0 || p.worldX >= BOARD || p.worldY >= BOARD ? -1 : y * W + x;
  }

  private neighbor(i: number, dx: number, dy: number): number {
    const x = (i % W) + dx;
    const y = Math.floor(i / W) + dy;
    return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
  }

  private touching(a: number, c: number): boolean {
    return Math.abs((a % W) - (c % W)) + Math.abs(Math.floor(a / W) - Math.floor(c / W)) === 1;
  }

  private down(p: Phaser.Input.Pointer): void {
    if (!this.enabled()) return;
    const cell = this.cellAt(p);
    if (cell < 0) return;
    this.cursor = cell;
    if (this.focus != null && this.focus !== cell && this.touching(this.focus, cell)) {
      this.pending = [this.focus, cell];
      this.focus = null;
      this.drag = null;
      return;
    }
    this.focus = cell;
    this.picked = true;
    this.drag = { x: p.x, y: p.y, cell };
  }

  private move(p: Phaser.Input.Pointer): void {
    const d = this.drag;
    if (!d || !p.isDown || !this.enabled()) return;
    const dx = (p.x - d.x) / this.res();
    const dy = (p.y - d.y) / this.res();
    if (Math.hypot(dx, dy) < SWIPE_PX) return;
    const to = Math.abs(dx) > Math.abs(dy) ? this.neighbor(d.cell, Math.sign(dx), 0) : this.neighbor(d.cell, 0, Math.sign(dy));
    this.drag = null;
    if (to >= 0) {
      this.pending = [d.cell, to];
      this.focus = null;
      this.picked = false;
    }
  }

  private up(): void {
    this.drag = null;
  }

  private key(ev: KeyboardEvent): void {
    if (!this.enabled()) return;
    if (ev.code === 'Space') {
      this.picked = !this.picked;
      this.focus = this.cursor;
      return;
    }
    const dir = DIRS[ev.code.replace('Arrow', '').toUpperCase()];
    if (!dir) return;
    if (this.focus == null) this.focus = this.cursor;
    if (this.picked) {
      const to = this.neighbor(this.cursor, dir[0], dir[1]);
      if (to >= 0) this.pending = [this.cursor, to];
      this.picked = false;
    } else {
      const to = this.neighbor(this.cursor, dir[0], dir[1]);
      if (to >= 0) this.cursor = to;
      this.focus = this.cursor;
    }
  }

  /** Forgets any half-made gesture (a round restarted). */
  reset(): void {
    this.pending = null;
    this.drag = null;
    this.focus = null;
    this.picked = false;
  }

  read(): Intent {
    const swap = this.pending;
    this.pending = null;
    return { swap };
  }
}
