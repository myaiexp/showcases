// Starfall's human input: drag by finger delta, or arrows and WASD
import * as Phaser from 'phaser';
import { COMET_SPEED, type Intent } from './types.ts';

type Keys = Record<string, Phaser.Input.Keyboard.Key>;

export class Human {
  private readonly scene: Phaser.Scene;
  private readonly keys: Keys | null;
  private readonly out: Intent = { dx: 0, dy: 0 };
  /** Pointer ids down when the run started: the tap that began it is not a drag. */
  private readonly ignored = new Set<number>();
  private tracked: Phaser.Input.Pointer | null = null;
  private lastX = 0;
  private lastY = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const kb = scene.input.keyboard;
    this.keys = kb ? (kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as Keys) : null;
  }

  /** Called as a round starts: whatever is held down now belongs to the tap that started it. */
  restart(): void {
    this.tracked = null;
    this.ignored.clear();
    for (const p of this.scene.input.manager.pointers) if (p.isDown) this.ignored.add(p.id);
  }

  /** This tick's displacement: the tracked finger's movement (in world units at `zoom`) plus key travel. */
  read(zoom: number, dt: number): Intent {
    const o = this.out;
    let dx = 0;
    let dy = 0;
    const k = this.keys;
    if (k) {
      const mx = (k.D!.isDown || k.RIGHT!.isDown ? 1 : 0) - (k.A!.isDown || k.LEFT!.isDown ? 1 : 0);
      const my = (k.S!.isDown || k.DOWN!.isDown ? 1 : 0) - (k.W!.isDown || k.UP!.isDown ? 1 : 0);
      const len = Math.hypot(mx, my) || 1;
      dx = (mx / len) * COMET_SPEED * dt;
      dy = (my / len) * COMET_SPEED * dt;
    }
    for (const p of this.scene.input.manager.pointers) {
      if (!p.isDown) {
        this.ignored.delete(p.id);
        if (this.tracked === p) this.tracked = null;
      } else if (!this.ignored.has(p.id) && !this.tracked) {
        this.tracked = p;
        this.lastX = p.x;
        this.lastY = p.y;
      }
    }
    const p = this.tracked;
    if (p) {
      dx += (p.x - this.lastX) / zoom;
      dy += (p.y - this.lastY) / zoom;
      this.lastX = p.x;
      this.lastY = p.y;
    }
    o.dx = dx;
    o.dy = dy;
    return o;
  }
}
