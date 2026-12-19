// Rooftop Golf ball: a circle body with drag, zone effects, the cup, chimneys and rest detection
import { turnOf } from './camera.ts';
import * as Phaser from 'phaser';
import type { Course } from './course.ts';
import { DAMPING, MAX_SPEED, ROLL_DECEL, SAND_DAMPING, SAND_DECEL, SINK_SPEED, STOP_SPEED, type Vec } from './shot.ts';
import { BALL_R, CUP_R } from './textures.ts';

export interface BallEvents {
  /** The ball stopped. */
  rest(): void;
  /** Something other than a shot set a resting ball moving. */
  moved(): void;
  water(): void;
  sink(): void;
  lip(): void;
  warp(from: Vec, to: Vec): void;
}

const SLOPE_ACC = 430;
const FAN_ACC = 470;
const WARP_SPEED = 380;
const SINK_R = CUP_R * 0.72;
const PULL_R = CUP_R * 1.7;
const LIP_R = CUP_R * 1.25;

interface Flags {
  sand: boolean;
  water: boolean;
  cup: boolean;
  slope: Vec | null;
  fan: Vec | null;
  chimney: string | null;
}

const fresh = (): Flags => ({ sand: false, water: false, cup: false, slope: null, fan: null, chimney: null });

export class Ball {
  readonly host: Phaser.GameObjects.Zone;
  readonly probe: Phaser.GameObjects.Zone;
  readonly sprite: Phaser.GameObjects.Image;
  readonly blob: Phaser.GameObjects.Image;
  state: 'rest' | 'roll' | 'held' = 'held';
  private body: Phaser.Physics.Arcade.Body;
  private f: Flags = fresh();
  private ev: BallEvents;
  /** True while the ball's centre is in sand (set each step). */
  inSand = false;
  private lipCool = 0;
  private warpAt: Vec | null = null;

  constructor(scene: Phaser.Scene, ev: BallEvents) {
    this.ev = ev;
    this.host = scene.add.zone(0, 0, BALL_R * 2, BALL_R * 2);
    scene.physics.add.existing(this.host);
    this.body = this.host.body as Phaser.Physics.Arcade.Body;
    this.body.setCircle(BALL_R).setBounce(0.8).setAllowGravity(false).setMaxSpeed(MAX_SPEED * 1.2).setDamping(true).setDrag(DAMPING, DAMPING);
    this.probe = scene.add.zone(0, 0, 4, 4);
    scene.physics.add.existing(this.probe);
    (this.probe.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    this.blob = scene.add.image(0, 0, 'rg-blob').setDisplaySize(BALL_R * 3.2, BALL_R * 3.2).setDepth(4);
    this.sprite = scene.add.image(0, 0, 'rg-ball').setDisplaySize(BALL_R * 2, BALL_R * 2).setDepth(8);
  }

  get x(): number {
    return this.host.x;
  }
  get y(): number {
    return this.host.y;
  }
  get speed(): number {
    return Math.hypot(this.body.velocity.x, this.body.velocity.y);
  }

  /** Puts the ball at rest at (x, y). */
  place(x: number, y: number): void {
    this.body.reset(x, y);
    this.probe.setPosition(x, y);
    this.f = fresh();
    this.state = 'rest';
    this.lipCool = 0;
    this.warpAt = null;
    this.sprite.setVisible(true).setScale(BALL_R * 2 / 108).setAlpha(1);
    this.blob.setVisible(true).setAlpha(1).setDisplaySize(BALL_R * 3.2, BALL_R * 3.2);
    this.follow();
  }

  launch(vx: number, vy: number): void {
    this.body.setVelocity(vx, vy);
    this.state = 'roll';
  }

  /** Freezes the ball (swallowed, drowned, between holes). */
  hold(): void {
    this.state = 'held';
    this.body.setVelocity(0, 0);
    this.f = fresh();
  }

  /** The overlap callback: a zone the ball's centre is in this step. */
  touch(zone: Phaser.GameObjects.GameObject): void {
    const k = zone.getData('k') as string;
    const dir = { x: (zone.getData('dx') as number) ?? 0, y: (zone.getData('dy') as number) ?? 0 };
    if (k === 'sand') this.f.sand = true;
    else if (k === 'water') this.f.water = true;
    else if (k === 'cup') this.f.cup = true;
    else if (k === 'slope') this.f.slope = dir;
    else if (k === 'fan') this.f.fan = dir;
    else if (k === 'a' || k === 'b') this.f.chimney = k;
  }

  /** After the physics step (fixed dt): zone effects, friction, the cup, rest. */
  step(dt: number, course: Course): void {
    const f = this.f;
    this.f = fresh();
    // The probe goes where the ball ended this step, so the next step's overlaps see it.
    this.probe.setPosition(this.host.x, this.host.y);
    this.inSand = f.sand;
    if (this.state === 'held') return;
    this.lipCool -= dt;
    const b = this.body;
    let vx = b.velocity.x;
    let vy = b.velocity.y;
    if (f.slope) {
      vx += f.slope.x * SLOPE_ACC * dt;
      vy += f.slope.y * SLOPE_ACC * dt;
    }
    if (f.fan) {
      vx += f.fan.x * FAN_ACC * dt;
      vy += f.fan.y * FAN_ACC * dt;
    }
    const pushed = f.slope !== null || f.fan !== null;
    let speed = Math.hypot(vx, vy);
    if (speed > 0) {
      const ns = Math.max(0, speed - (f.sand ? SAND_DECEL : ROLL_DECEL) * dt);
      vx *= ns / speed;
      vy *= ns / speed;
      speed = ns;
    }
    b.setDrag(f.sand ? SAND_DAMPING : DAMPING);
    if (f.water) return this.ev.water();
    if (f.cup && this.cup(dt, course, vx, vy, speed)) return;
    if (f.chimney && this.warp(course, f.chimney, speed)) return;
    if (!pushed && speed < STOP_SPEED) {
      b.setVelocity(0, 0);
      if (this.state === 'roll') {
        this.state = 'rest';
        this.ev.rest();
      }
      return;
    }
    b.setVelocity(vx, vy);
    if (this.state === 'rest' && speed > STOP_SPEED * 2) {
      this.state = 'roll';
      this.ev.moved();
    }
  }

  /** The cup: pulls a slow ball in, keeps it under SINK_SPEED, turns a fast one away. True when it ended the step. */
  private cup(dt: number, course: Course, vx: number, vy: number, speed: number): boolean {
    const dx = course.cup.x - this.host.x;
    const dy = course.cup.y - this.host.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < SINK_R && speed < SINK_SPEED) {
      this.ev.sink();
      return true;
    }
    if (speed >= SINK_SPEED && d < LIP_R && this.lipCool <= 0) {
      // Lips out: the ball is turned to the side it came in on and loses some pace.
      const side = vx * dy - vy * dx > 0 ? 1 : -1;
      const a = side * 0.7;
      this.body.setVelocity((vx * Math.cos(a) - vy * Math.sin(a)) * 0.8, (vx * Math.sin(a) + vy * Math.cos(a)) * 0.8);
      this.lipCool = 0.5;
      this.ev.lip();
      return true;
    }
    if (speed < SINK_SPEED && d < PULL_R) {
      this.body.setVelocity(vx + (dx / d) * 420 * dt, vy + (dy / d) * 420 * dt);
      return true;
    }
    return false;
  }

  /** A slow ball over a chimney drops in and comes out of its twin, nudged away from it. */
  private warp(course: Course, which: string, speed: number): boolean {
    const ch = course.chimneys;
    if (!ch || speed >= WARP_SPEED) return false;
    if (this.warpAt) {
      if (Math.hypot(this.warpAt.x - this.host.x, this.warpAt.y - this.host.y) < 46) return false;
      this.warpAt = null;
    }
    const from = which === 'a' ? ch.a : ch.b;
    if (Math.hypot(from.x - this.host.x, from.y - this.host.y) > 30) return false;
    const to = which === 'a' ? ch.b : ch.a;
    const v = this.body.velocity;
    const aim = speed > 20 ? { x: v.x / speed, y: v.y / speed } : { x: Math.sign(course.cup.x - to.x) || 1, y: 0 };
    const out = Math.max(150, Math.min(speed, 240));
    this.body.reset(to.x, to.y);
    this.body.setVelocity(aim.x * out, aim.y * out);
    this.probe.setPosition(to.x, to.y);
    this.warpAt = to;
    this.ev.warp(from, to);
    return true;
  }

  /** The picture follows the body; it turns as it rolls. */
  follow(dt = 0): void {
    if (this.state === 'held') return;
    this.sprite.setPosition(this.host.x, this.host.y);
    this.sprite.rotation += (this.speed * dt) / BALL_R;
    // The soft shadow falls down and right on screen, so its offset turns against the camera.
    const r = -turnOf(this.sprite.scene.cameras.main);
    this.blob.setPosition(this.host.x + 5 * Math.cos(r) - 7 * Math.sin(r), this.host.y + 5 * Math.sin(r) + 7 * Math.cos(r));
  }
}
