// Moth input: screen halves flip, bottom right pulls the plunger, keys too
import * as Phaser from 'phaser';
import { pointerCss, screenOf } from '../../shared/game/view.ts';

/** What a player can ask for this tick: hold either flipper, hold the plunger back. */
export interface Intent {
  left: boolean;
  right: boolean;
  pull: boolean;
}

type Zone = 'left' | 'right' | 'pull';

export const PULL_ZONE = { w: 120, h: 170 };

export class HumanInput {
  private scene: Phaser.Scene;
  private down = new Map<number, Zone>();
  private keys: Record<'z' | 'slash' | 'left' | 'right' | 'space', Phaser.Input.Keyboard.Key> | null;
  private gate: () => boolean;
  private laneReady: () => boolean;
  /** Pointers held when play began: the tap that started it must not also flip or pull. */
  private swallow = new Set<number>();
  private out: Intent = { left: false, right: false, pull: false };

  /** `gate` says whether input counts right now (false under a panel). */
  constructor(scene: Phaser.Scene, gate: () => boolean, laneReady: () => boolean) {
    this.scene = scene;
    this.gate = gate;
    this.laneReady = laneReady;
    const K = Phaser.Input.Keyboard.KeyCodes;
    const kb = scene.input.keyboard;
    this.keys = kb
      ? {
          z: kb.addKey(K.Z),
          slash: kb.addKey(K.FORWARD_SLASH),
          left: kb.addKey(K.LEFT),
          right: kb.addKey(K.RIGHT),
          space: kb.addKey(K.SPACE),
        }
      : null;
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.gate() && !this.swallow.has(p.id)) this.down.set(p.id, this.zoneOf(p));
    });
    const up = (p: Phaser.Input.Pointer): void => {
      this.down.delete(p.id);
      this.swallow.delete(p.id);
    };
    scene.input.on(Phaser.Input.Events.POINTER_UP, up);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, up);
  }

  private zoneOf(p: Phaser.Input.Pointer): Zone {
    const s = screenOf(this.scene);
    const c = pointerCss(this.scene, p);
    // With no ball in the lane the corner is just more of the right flipper's half.
    if (this.laneReady() && c.x > s.width - PULL_ZONE.w && c.y > s.height - PULL_ZONE.h) return 'pull';
    return c.x < s.width / 2 ? 'left' : 'right';
  }

  /** Forget everything held (a new round, or a panel coming up). */
  clear(): void {
    this.down.clear();
    this.swallow.clear();
    const m = this.scene.input.manager;
    for (const p of [...m.pointers, m.mousePointer]) if (p?.isDown) this.swallow.add(p.id);
  }

  read(): Intent {
    const o = this.out;
    o.left = o.right = o.pull = false;
    if (!this.gate()) return o;
    for (const z of this.down.values()) {
      if (z === 'left') o.left = true;
      else if (z === 'right') o.right = true;
      else o.pull = true;
    }
    const k = this.keys;
    if (k) {
      o.left ||= k.z.isDown || k.left.isDown;
      o.right ||= k.slash.isDown || k.right.isDown;
      o.pull ||= k.space.isDown;
    }
    return o;
  }
}
