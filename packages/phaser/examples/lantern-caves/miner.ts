// The miner: an Arcade body with coyote time, jump buffering and a variable jump, carrying the lantern light
import * as Phaser from 'phaser';
import type { Fx } from './fx.ts';
import { PALETTE } from './textures.ts';
import { BUFFER_MS, COYOTE_MS, JUMP_CUT, JUMP_V, MAX_FALL, RUN, TILE, lanternRadius, type Intent } from './rules.ts';
import type { Cell } from './reach.ts';

const FEET = 14;

export class Miner {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  readonly light: Phaser.GameObjects.Light;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly fx: Fx;
  private coyote = 0;
  private buffer = 0;
  private held = false;
  private rising = false;
  private wasGrounded = true;
  private stepAt = 0;
  private hurtUntil = 0;
  private snuffed = false;
  grounded = true;
  facing = 1;

  constructor(scene: Phaser.Scene, fx: Fx) {
    this.fx = fx;
    this.sprite = scene.physics.add.sprite(0, 0, 'lc-miner').setDepth(5);
    const body = this.sprite.body;
    body.setSize(12, 21).setOffset(7, 8);
    body.setMaxVelocity(260, MAX_FALL);
    this.glow = scene.add.image(0, 0, 'lc-glow').setBlendMode(Phaser.BlendModes.ADD).setTint(PALETTE.lantern).setDepth(4);
    this.light = scene.lights.addLight(0, 0, 150, PALETTE.lantern, 2.3, 26);
  }

  get x(): number {
    return this.sprite.x;
  }

  /** The y of the soles of the feet. */
  get feet(): number {
    return this.sprite.y + FEET;
  }

  get vy(): number {
    return this.sprite.body.velocity.y;
  }

  get invulnerable(): boolean {
    return this.hurtUntil > this.sprite.scene.time.now;
  }

  place(c: Cell): void {
    this.sprite.enableBody(true, (c.x + 0.5) * TILE, (c.y + 1) * TILE - FEET - 0.5, true, true);
    this.sprite.setVelocity(0, 0).setAlpha(1).setFlipX(false);
    this.coyote = this.buffer = 0;
    this.held = this.rising = false;
    this.facing = 1;
    this.grounded = this.wasGrounded = true;
    this.snuffed = false;
    this.hurtUntil = 0;
  }

  /** A bat bites: a short hop back and a stretch of grace. */
  hurt(now: number, from: number): void {
    this.hurtUntil = now + 1100;
    this.sprite.setVelocity(from >= this.x ? -120 : 120, -170);
  }

  /** Lets the lantern die down (the miner has lost). */
  snuff(): void {
    this.snuffed = true;
  }

  update(intent: Intent, dt: number, now: number, oil: number): void {
    const s = this.sprite;
    const body = s.body;
    const grounded = body.blocked.down || body.touching.down;
    if (grounded && !this.wasGrounded && body.velocity.y >= 0) this.fx.puff(s.x, this.feet, 5);
    this.wasGrounded = grounded;
    this.grounded = grounded;
    this.coyote = grounded ? COYOTE_MS : this.coyote - dt * 1000;
    const pressed = intent.jump && !this.held;
    this.buffer = pressed ? BUFFER_MS : this.buffer - dt * 1000;
    this.held = intent.jump;
    if (this.buffer > 0 && this.coyote > 0) {
      s.setVelocityY(-JUMP_V);
      this.buffer = this.coyote = 0;
      this.rising = true;
      this.fx.puff(s.x, this.feet, 4);
    }
    if (this.rising && !intent.jump && body.velocity.y < 0) {
      s.setVelocityY(body.velocity.y * JUMP_CUT);
      this.rising = false;
    }
    if (body.velocity.y >= 0) this.rising = false;
    const want = intent.dir * RUN;
    const accel = (grounded ? 1900 : 1200) * dt;
    const vx = body.velocity.x;
    s.setVelocityX(vx + Math.max(-accel, Math.min(accel, want - vx)));
    if (intent.dir !== 0) {
      this.facing = intent.dir > 0 ? 1 : -1;
      s.setFlipX(this.facing < 0);
      this.stepAt -= dt * 1000;
      if (grounded && this.stepAt <= 0) {
        this.stepAt = 190;
        this.fx.puff(s.x - this.facing * 4, this.feet, 1);
      }
    }
    s.setAlpha(this.invulnerable ? 0.55 + 0.45 * Math.sin(now / 45) : 1);
    // Lean into the run; a squash on the jump.
    s.setAngle(Phaser.Math.Linear(s.angle, intent.dir * (grounded ? 5 : 9), Math.min(1, dt * 14)));
    this.carry(oil, now);
  }

  /** The lantern hangs at the miner's hand; its radius is the oil, with a flicker that grows as it runs low. */
  private carry(oil: number, now: number): void {
    const s = this.sprite;
    const low = oil < 25 ? 1 : 0;
    const flick = 1 + (0.025 + low * 0.06) * Math.sin(now / (70 - low * 25)) + 0.015 * Math.sin(now / 23);
    const lx = s.x + this.facing * 9;
    const ly = s.y + 4;
    const r = lanternRadius(oil) * flick * (this.snuffed ? 0.35 : 1);
    this.light.setPosition(lx, ly).setRadius(r).setIntensity(this.snuffed ? 0.5 : 2.3);
    this.glow.setPosition(lx, ly).setScale(0.5 + r / 260).setAlpha(0.5 + 0.2 * flick - low * 0.1);
  }
}
