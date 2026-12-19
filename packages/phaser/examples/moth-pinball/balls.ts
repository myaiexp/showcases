// Moth ball pool: serve into the lane, hold in the lock, launch, release
import * as Phaser from 'phaser';
import { BALL_R, LANE_REST_Y, LANE_X, LOCK, TUNE } from './geometry.ts';
import { CAT, PARKED, type Mods } from './physics.ts';

export type Mode = 'off' | 'lane' | 'play' | 'held';

export interface Ball {
  body: MatterJS.BodyType;
  img: Phaser.GameObjects.Image;
  mode: Mode;
  /** How long the ball has hardly moved, ms (a stuck ball gets a nudge). */
  still: number;
}

export class Balls {
  readonly list: Ball[];
  private m: Mods;

  constructor(scene: Phaser.Scene, m: Mods, bodies: MatterJS.BodyType[]) {
    this.m = m;
    this.list = bodies.map((body) => ({
      body,
      img: scene.add.image(PARKED.x, PARKED.y, 'mp-ball').setDisplaySize(BALL_R * 2, BALL_R * 2).setDepth(5).setLighting(true).setVisible(false),
      mode: 'off',
      still: 0,
    }));
  }

  ofBody(body: MatterJS.BodyType): Ball | undefined {
    const i = Number(body.parent.label.split(':')[1]);
    return body.parent.label.startsWith('ball:') ? this.list[i] : undefined;
  }

  private place(b: Ball, x: number, y: number, vx: number, vy: number, solid: boolean, mode: Mode): void {
    const { body: Body } = this.m;
    Body.setStatic(b.body, false);
    b.body.collisionFilter.category = solid ? CAT.ball : CAT.off;
    b.body.collisionFilter.mask = solid ? CAT.wall | CAT.ball : 0;
    Body.setPosition(b.body, { x, y }, false);
    Body.setVelocity(b.body, { x: vx, y: vy });
    Body.setAngularVelocity(b.body, 0);
    b.mode = mode;
    b.still = 0;
    b.img.setVisible(mode !== 'off').setPosition(x, y);
  }

  /** A fresh ball resting at the foot of the plunger lane. */
  serve(b: Ball): void {
    this.place(b, LANE_X, LANE_REST_Y, 0, 0, true, 'lane');
  }

  park(b: Ball): void {
    this.place(b, PARKED.x, PARKED.y, 0, 0, false, 'off');
    this.m.body.setStatic(b.body, true);
  }

  /** The lock keeps a ball in its cup; `slot` 0 or 1 picks which side of the cup. */
  hold(b: Ball, slot: number): void {
    this.place(b, LOCK.x + (slot ? 5 : -5), LOCK.y, 0, 0, false, 'held');
    this.m.body.setStatic(b.body, true);
  }

  /** Lets a held or arriving ball out of the cup, thrown down and to one side. */
  release(b: Ball, dir: number): void {
    this.place(b, LOCK.x + dir * 6, LOCK.y + 6, dir * 3.2, 5, true, 'play');
  }

  /** The ball at the plunger, if any. */
  inLane(): Ball | undefined {
    return this.list.find((b) => b.mode === 'lane');
  }

  /** Throws the lane's ball up the lane; power 0..1. */
  launch(b: Ball, power: number): void {
    const v = TUNE.plungeMin + (TUNE.plungeMax - TUNE.plungeMin) * Math.max(0, Math.min(1, power));
    this.m.body.setVelocity(b.body, { x: 0, y: -v });
    b.mode = 'play';
    b.still = 0;
  }

  free(): Ball | undefined {
    return this.list.find((b) => b.mode === 'off');
  }

  held(): Ball | undefined {
    return this.list.find((b) => b.mode === 'held');
  }

  parkAll(): void {
    for (const b of this.list) this.park(b);
  }

  sync(): void {
    for (const b of this.list) if (b.mode !== 'off') b.img.setPosition(b.body.position.x, b.body.position.y);
  }
}
