// Gravel Rally input: keys, or hold the left or right half on touch
import * as Phaser from 'phaser';
import type { Controls } from './car.ts';

/**
 * Keys: up throttle, down brake then reverse, left and right steer, space the handbrake.
 * Touch (and mouse): hold the left half to steer left with the throttle on, the right half to
 * steer right, both halves together to brake.
 */
export class HumanInput {
  private scene: Phaser.Scene;
  private keys: Record<'left' | 'right' | 'up' | 'down' | 'a' | 'd' | 'w' | 's' | 'space', Phaser.Input.Keyboard.Key> | null;
  /** Pointers that were already down when the run began (the tap that started it). */
  private swallowed = new Set<number>();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const K = Phaser.Input.Keyboard.KeyCodes;
    const kb = scene.input.keyboard;
    this.keys = kb
      ? {
          left: kb.addKey(K.LEFT),
          right: kb.addKey(K.RIGHT),
          up: kb.addKey(K.UP),
          down: kb.addKey(K.DOWN),
          a: kb.addKey(K.A),
          d: kb.addKey(K.D),
          w: kb.addKey(K.W),
          s: kb.addKey(K.S),
          space: kb.addKey(K.SPACE),
        }
      : null;
  }

  /** A new run: a finger already down (the starting tap) does nothing until it lifts. */
  rearm(): void {
    this.swallowed.clear();
    for (const p of this.scene.input.manager.pointers) if (p.isDown) this.swallowed.add(p.id);
  }

  read(): Controls {
    const k = this.keys;
    let steer = 0;
    let throttle = 0;
    let hand = false;
    if (k) {
      steer = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
      throttle = (k.up.isDown || k.w.isDown ? 1 : 0) - (k.down.isDown || k.s.isDown ? 1 : 0);
      hand = k.space.isDown;
    }
    let left = false;
    let right = false;
    const half = this.scene.scale.width / 2;
    for (const p of this.scene.input.manager.pointers) {
      if (!p.isDown) {
        this.swallowed.delete(p.id);
        continue;
      }
      if (this.swallowed.has(p.id)) continue;
      if (p.x < half) left = true;
      else right = true;
    }
    if (left || right) {
      if (left && right) throttle = -1;
      else {
        steer = right ? 1 : -1;
        throttle = 1;
      }
    }
    return { throttle, steer, hand };
  }
}
