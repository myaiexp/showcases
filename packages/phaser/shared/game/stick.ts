// A virtual thumb-stick for touch play, drawn in a HUD scene (units: CSS pixels)
import * as Phaser from 'phaser';
import { onResize, pointerCss, type Rect, type Screen } from './view.ts';

export interface StickOptions {
  /** How far the knob travels from the base centre, CSS px (default 44). */
  radius?: number;
  tint?: number;
}

/**
 * Claims the first touch that goes down inside `zone` (recomputed on resize, CSS px) and follows
 * it until it lifts: `x`/`y` is the knob's offset over `radius` (a vector of length ≤ 1), and the
 * base sits where the thumb landed. A mouse never claims it (`pointer.wasTouch`). Several sticks
 * share a scene through Phaser's multi-pointer input: the game config sets
 * `input: { ...stage.config.input, activePointers: 3 }`. Lives in a hudCamera scene.
 */
export class Stick {
  x = 0;
  y = 0;
  active = false;
  /** Set on the frame a touch claimed the stick; the game clears it (e.g. a tap-to-fire). */
  pressed = false;
  readonly radius: number;
  private readonly scene: Phaser.Scene;
  private readonly zoneOf: (s: Screen) => Rect;
  private zone: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private id = -1;
  private ox = 0;
  private oy = 0;
  private readonly base: Phaser.GameObjects.Arc;
  private readonly knob: Phaser.GameObjects.Arc;

  constructor(scene: Phaser.Scene, zone: (s: Screen) => Rect, opts: StickOptions = {}) {
    this.scene = scene;
    this.zoneOf = zone;
    this.radius = opts.radius ?? 44;
    const tint = opts.tint ?? 0xffffff;
    this.base = scene.add.circle(0, 0, this.radius, tint, 0.08).setStrokeStyle(2, tint, 0.35).setVisible(false);
    this.knob = scene.add.circle(0, 0, this.radius * 0.45, tint, 0.35).setVisible(false);
    onResize(scene, (s) => {
      this.zone = this.zoneOf(s);
    });
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.move, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.up, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.up, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  /** The vector's length, 0..1. */
  get magnitude(): number {
    return Math.hypot(this.x, this.y);
  }

  private down(pointer: Phaser.Input.Pointer): void {
    if (this.active || !pointer.wasTouch) return;
    const p = pointerCss(this.scene, pointer);
    const z = this.zone;
    if (p.x < z.x || p.y < z.y || p.x > z.x + z.width || p.y > z.y + z.height) return;
    this.id = pointer.id;
    this.active = true;
    this.pressed = true;
    this.ox = p.x;
    this.oy = p.y;
    this.x = this.y = 0;
    this.base.setPosition(p.x, p.y).setVisible(true);
    this.knob.setPosition(p.x, p.y).setVisible(true);
  }

  private move(pointer: Phaser.Input.Pointer): void {
    if (!this.active || pointer.id !== this.id) return;
    const p = pointerCss(this.scene, pointer);
    let dx = p.x - this.ox;
    let dy = p.y - this.oy;
    const d = Math.hypot(dx, dy);
    if (d > this.radius) {
      dx *= this.radius / d;
      dy *= this.radius / d;
    }
    this.x = dx / this.radius;
    this.y = dy / this.radius;
    this.knob.setPosition(this.ox + dx, this.oy + dy);
  }

  private up(pointer: Phaser.Input.Pointer): void {
    if (!this.active || pointer.id !== this.id) return;
    this.release();
  }

  /** Lets go, as if the thumb lifted (also on a phase change). */
  release(): void {
    this.active = false;
    this.id = -1;
    this.x = this.y = 0;
    this.base.setVisible(false);
    this.knob.setVisible(false);
  }

  destroy(): void {
    const input = this.scene.input;
    input.off(Phaser.Input.Events.POINTER_DOWN, this.down, this);
    input.off(Phaser.Input.Events.POINTER_MOVE, this.move, this);
    input.off(Phaser.Input.Events.POINTER_UP, this.up, this);
    input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.up, this);
  }
}
