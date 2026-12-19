// The thief: walks a planned route one tile at a time (a tween per step), re-plannable mid-walk
import * as Phaser from 'phaser';
import { astar, DIRS, isSolid, type Cell, type Grid } from './grid.ts';
import { TILE } from './textures.ts';

export const STEP_MS = 170;
const MAX_ROUTE = 80;

export class Thief {
  readonly sprite: Phaser.GameObjects.Image;
  /** The tile the thief is on, or walking into: the plan always starts here. */
  cell: Cell = { x: 0, y: 0 };
  private route: Cell[] = [];
  private walking: Phaser.Tweens.Tween | null = null;
  readonly glow: Phaser.GameObjects.Image;
  private readonly scene: Phaser.Scene;
  private readonly onArrive: (c: Cell) => void;

  constructor(scene: Phaser.Scene, onArrive: (c: Cell) => void) {
    this.scene = scene;
    this.onArrive = onArrive;
    this.glow = scene.add.image(0, 0, 'ah-ring').setDepth(4).setTint(0x5ee6e0).setAlpha(0.3).setScale(0.8).setBlendMode(Phaser.BlendModes.ADD);
    this.sprite = scene.add.image(0, 0, 'ah-thief').setOrigin(0.42, 0.5).setDepth(5);
  }

  /** Where the thief is right now, in tile units (cell centres at +0.5). */
  get pos(): { x: number; y: number } {
    return { x: this.sprite.x / TILE, y: this.sprite.y / TILE };
  }

  get busy(): boolean {
    return this.walking !== null;
  }

  place(c: Cell): void {
    this.halt();
    this.cell = { ...c };
    this.sprite.setPosition((c.x + 0.5) * TILE, (c.y + 0.5) * TILE).setAngle(0).setScale(1).setAlpha(1).setVisible(true);
  }

  halt(): void {
    this.route.length = 0;
    this.walking?.stop();
    this.walking = null;
    this.scene.tweens.killTweensOf(this.sprite);
  }

  /** Walk to `to` by the shortest path from the tile the thief is heading for; false when there is none. */
  goTo(g: Grid, to: Cell): boolean {
    const path = astar(g, this.cell, to);
    if (!path) return false;
    this.route = path.slice(1, MAX_ROUTE);
    return true;
  }

  /** One tile in direction `d` (an index into DIRS), replacing any walk. */
  nudge(g: Grid, d: number): void {
    const dir = DIRS[d]!;
    const x = this.cell.x + dir.x;
    const y = this.cell.y + dir.y;
    this.route = isSolid(g, x, y) ? [] : [{ x, y }];
  }

  /** Keeps the faint personal glow under the thief, which stays readable in the dark. */
  follow(): void {
    this.glow.setPosition(this.sprite.x, this.sprite.y).setAlpha(0.3 * this.sprite.alpha).setVisible(this.sprite.visible);
  }

  /** Starts the next step when the last one has landed. */
  update(): void {
    if (this.walking || !this.route.length) return;
    const next = this.route.shift()!;
    const angle = Math.atan2(next.y - this.cell.y, next.x - this.cell.x);
    this.cell = next;
    this.scene.tweens.add({ targets: this.sprite, rotation: this.sprite.rotation + Phaser.Math.Angle.Wrap(angle - this.sprite.rotation), duration: STEP_MS * 0.6 });
    this.walking = this.scene.tweens.add({
      targets: this.sprite,
      x: (next.x + 0.5) * TILE,
      y: (next.y + 0.5) * TILE,
      duration: STEP_MS,
      ease: 'Linear',
      onComplete: () => {
        this.walking = null;
        this.onArrive(next);
        this.update();
      },
    });
  }
}
