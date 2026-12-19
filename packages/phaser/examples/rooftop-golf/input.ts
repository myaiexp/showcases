// Rooftop Golf human input: press near the ball and pull back (mouse or touch), or arrows and space
import * as Phaser from 'phaser';
import { shotVelocity, type Vec } from './shot.ts';

/** What a player can ask for this tick: the aim being shown, or a shot being fired. */
export interface Intent {
  aim: boolean;
  /** Direction the ball will go, radians. */
  angle: number;
  /** 0..1 */
  power: number;
  fire: boolean;
}

export const NO_INTENT: Intent = { aim: false, angle: 0, power: 0, fire: false };

export interface AimView {
  ball(): Vec;
  /** CSS pixels per world unit. */
  scale(): number;
  /** False while a shot is rolling or a panel is up. */
  gate(): boolean;
}

const GRAB = 86;

export class HumanInput {
  private view: AimView;
  private scene: Phaser.Scene;
  /** Pointers that were already down when a round began (the tap that started play). */
  private skip = new Set<Phaser.Input.Pointer>();
  private ptr: Phaser.Input.Pointer | null = null;
  private keys: Phaser.Types.Input.Keyboard.CursorKeys | null;
  private space: Phaser.Input.Keyboard.Key | null;
  private angle = 0;
  private keyAim = false;
  private charge = 0;
  private chargeDir = 1;

  constructor(scene: Phaser.Scene, view: AimView) {
    this.view = view;
    this.scene = scene;
    this.keys = scene.input.keyboard?.createCursorKeys() ?? null;
    this.space = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) ?? null;
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.ptr || !this.view.gate() || this.skip.has(p)) return;
      const b = this.view.ball();
      if (Math.hypot(p.worldX - b.x, p.worldY - b.y) * this.view.scale() <= GRAB) this.ptr = p;
    });
  }

  /** Points the keys' aim at a new direction (a new hole). */
  face(angle: number): void {
    this.angle = angle;
    this.keyAim = false;
    this.charge = 0;
    this.ptr = null;
    this.skip.clear();
    for (const p of this.scene.input.manager.pointers) if (p.isDown) this.skip.add(p);
  }

  read(dt: number): Intent {
    for (const p of this.skip) if (!p.isDown) this.skip.delete(p);
    if (!this.view.gate()) {
      this.ptr = null;
      this.keyAim = false;
      return NO_INTENT;
    }
    const p = this.ptr;
    if (p) {
      const b = this.view.ball();
      const k = this.view.scale();
      const s = shotVelocity({ x: (p.worldX - b.x) * k, y: (p.worldY - b.y) * k });
      if (s.power > 0) this.angle = Math.atan2(s.y, s.x);
      if (!p.isDown) {
        this.ptr = null;
        return { aim: false, angle: this.angle, power: s.power, fire: s.power > 0 };
      }
      return { aim: s.power > 0, angle: this.angle, power: s.power, fire: false };
    }
    return this.readKeys(dt);
  }

  private readKeys(dt: number): Intent {
    const { keys, space } = this;
    if (!keys || !space) return NO_INTENT;
    const turn = (keys.right.isDown ? 1 : 0) - (keys.left.isDown ? 1 : 0);
    if (turn !== 0) {
      this.angle += turn * 1.9 * dt;
      this.keyAim = true;
    }
    if (space.isDown) {
      this.keyAim = true;
      this.charge += this.chargeDir * dt * 0.9;
      if (this.charge >= 1 || this.charge <= 0) {
        this.charge = Phaser.Math.Clamp(this.charge, 0, 1);
        this.chargeDir = -this.chargeDir;
      }
    } else if (this.keyAim && this.charge > 0.04) {
      const out = { aim: false, angle: this.angle, power: this.charge, fire: true };
      this.charge = 0;
      this.chargeDir = 1;
      this.keyAim = false;
      return out;
    }
    return this.keyAim ? { aim: true, angle: this.angle, power: space.isDown ? this.charge : 0.3, fire: false } : NO_INTENT;
  }
}
