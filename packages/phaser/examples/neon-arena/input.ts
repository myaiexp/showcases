// Human input for Neon Arena: WASD or arrows, the mouse, and two thumb-sticks on touch
import * as Phaser from 'phaser';
import type { GameCtx, Intent } from './types.ts';

type Keys = Record<string, Phaser.Input.Keyboard.Key>;

export class Human {
  private readonly scene: Phaser.Scene;
  private readonly ctx: GameCtx;
  private readonly keys: Keys | null;
  private readonly out: Intent = { mx: 0, my: 0, aim: 0, fire: false };
  private readonly world = new Phaser.Math.Vector2();
  /** True while the press that started the run is still held, so it does not also fire. */
  private swallow = false;

  constructor(scene: Phaser.Scene, ctx: GameCtx) {
    this.scene = scene;
    this.ctx = ctx;
    const kb = scene.input.keyboard;
    this.keys = kb ? (kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE') as Keys) : null;
  }

  /** Called as a round starts: a button already down belongs to the click that started it. */
  restart(): void {
    const p = this.scene.input.activePointer;
    this.swallow = !p.wasTouch && p.isDown;
  }

  /** Reads this tick's intent for a player standing at (px, py), seen through `cam`. */
  read(cam: Phaser.Cameras.Scene2D.Camera, px: number, py: number): Intent {
    const o = this.out;
    const k = this.keys;
    let mx = 0;
    let my = 0;
    if (k) {
      mx = (k.D!.isDown || k.RIGHT!.isDown ? 1 : 0) - (k.A!.isDown || k.LEFT!.isDown ? 1 : 0);
      my = (k.S!.isDown || k.DOWN!.isDown ? 1 : 0) - (k.W!.isDown || k.UP!.isDown ? 1 : 0);
    }
    let fire = !!k?.SPACE!.isDown;
    const sticks = this.ctx.sticks;
    if (sticks?.move.active) {
      mx += sticks.move.x;
      my += sticks.move.y;
    }
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    const ptr = this.scene.input.activePointer;
    if (!ptr.wasTouch) {
      cam.getWorldPoint(ptr.x, ptr.y, this.world);
      o.aim = Math.atan2(this.world.y - py, this.world.x - px);
      if (this.swallow && !ptr.isDown) this.swallow = false;
      fire = fire || (ptr.isDown && !this.swallow);
    }
    const aim = sticks?.aim;
    if (aim?.active) {
      if (aim.magnitude > 0.18) o.aim = Math.atan2(aim.y, aim.x);
      fire = true;
    }
    o.mx = mx;
    o.my = my;
    o.fire = fire;
    return o;
  }
}
