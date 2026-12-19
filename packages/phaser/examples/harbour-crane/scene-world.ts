// Harbour Crane world: Matter physics, round rules, rising camera, crane loop
import * as Phaser from 'phaser';
import { fitCamera, onResize, screenOf } from '../../shared/game/view.ts';
import { newMemo, think, type CraneView } from './autopilot.ts';
import { Backdrop } from './backdrop.ts';
import { BoxPool, MAX_BOXES, type Box } from './boxes.ts';
import { REG, type GameCtx } from './ctx.ts';
import { CABLE_LEN, Crane } from './crane.ts';
import { Fx, WATER_Y } from './fx.ts';
import { HumanInput } from './input.ts';
import { aimError, dropScore, hash01, swingAmp, windAt } from './swing.ts';
import { BARGE_W, BOX_H, BOX_W, makeTextures } from './textures.ts';

const GAP = 50;
const CUSHION = 0.15;
const SETTLE_MS = 800;
const RAIL_X = 90;

export class World extends Phaser.Scene {
  private ctx: GameCtx;
  private pool!: BoxPool;
  private crane!: Crane;
  private fx!: Fx;
  private backdrop!: Backdrop;
  private human!: HumanInput;
  private deck!: MatterJS.BodyType;
  private bob = { v: -3 };
  private cableA = { v: 1 };
  private state: 'hang' | 'fall' | 'settle' | 'reload' | 'over' = 'reload';
  private n = 0;
  private score = 0;
  private combo = 0;
  private rounds = 0;
  private seed = 1;
  private serial = 0;
  private armedAt = 0;
  private settleAt = 0;
  private playAt = 0;
  private wind = 0;
  private gust = 0;
  private topX = 0;
  private surface = 0;
  private rectY = -232;
  private rectH = 300;
  private railTarget = -186;
  private zoom = 1;
  private grabbed: Box | null = null;
  private memo = newMemo();
  private endTimer: Phaser.Time.TimerEvent | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    makeTextures(this);
    const m = this.matter;
    this.deck = m.add.rectangle(0, 20, BARGE_W, 40, { isStatic: true, label: 'deck', friction: 0.9 });
    m.add.rectangle(0, WATER_Y + 900, 9000, 1800, { isStatic: true, isSensor: true, label: 'water' });
    this.backdrop = new Backdrop(this);
    this.pool = new BoxPool(this);
    this.crane = new Crane(this);
    this.fx = new Fx(this, screenOf(this).res);
    this.human = new HumanInput(this, () => this.humanMay());
    // The barge bobs on a tweened sine; each physics step moves its static body to the tween's value.
    this.tweens.add({ targets: this.bob, v: 3, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const step = (): void => this.beforeStep();
    m.world.on('beforeupdate', step);
    m.world.on('collisionstart', this.onCollide, this);
    const off = this.ctx.flow.on((p) => {
      if (p !== 'over') this.resetRound();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      m.world.off('beforeupdate', step);
      m.world.off('collisionstart', this.onCollide, this);
    });
    onResize(this, () => fitCamera(this.cameras.main, { x: -210, y: this.rectY, width: 420, height: this.rectH }));
    this.resetRound();
    this.scene.launch('hud');
  }

  private humanMay(): boolean {
    return this.ctx.flow.phase === 'play' && this.state === 'hang' && this.time.now - this.armedAt > 250 && this.time.now - this.playAt > 280;
  }

  /** A fresh round: containers back in the pool, crane over the empty barge, first container hung. */
  private resetRound(): void {
    // A stale end-of-round timer must not score the new run.
    this.endTimer?.remove(false);
    this.endTimer = null;
    this.tweens.killTweensOf(this.crane);
    this.crane.drop();
    this.pool.reset();
    this.fx.clear();
    this.rounds++;
    this.seed = this.rounds * 7919 + 13;
    this.n = this.score = this.combo = 0;
    this.playAt = this.time.now;
    this.topX = 0;
    this.surface = 0;
    this.railTarget = -(CABLE_LEN + BOX_H + GAP);
    this.crane.x = 0;
    this.crane.y = this.railTarget;
    this.rectY = this.railTarget - 46;
    this.rectH = 300;
    this.cableA.v = 1;
    this.registry.set(REG.result, null);
    this.registry.set(REG.reason, '');
    this.publish();
    this.hang();
  }

  private publish(): void {
    this.registry.set(REG.score, this.score);
    this.registry.set(REG.combo, this.combo);
    this.registry.set(REG.count, this.n);
  }

  /** Hangs the next container from the hook, swung out to a side the seed picks. */
  private hang(): void {
    const box = this.pool.take(this.crane.x, this.crane.y + CABLE_LEN, this.n);
    if (!box) return void this.finish('Harbour full');
    box.supportX = this.topX;
    const side = hash01(this.seed + 5, this.n) < 0.5 ? -1 : 1;
    this.crane.arm(box, swingAmp(this.n) * side);
    this.tweens.add({ targets: this.cableA, v: 1, duration: 220 });
    this.state = 'hang';
    this.armedAt = this.time.now;
    this.serial++;
  }

  /** Called at the top of every physics step. */
  private beforeStep(): void {
    this.matter.body.setPosition(this.deck, { x: 0, y: 20 + this.bob.v }, true);
    this.crane.apply();
    const held = this.crane.held;
    if (held) {
      const f = held.body.mass * 2.2e-4 * this.wind * this.gust;
      this.matter.body.applyForce(held.body, held.body.position, { x: f, y: 0 });
    }
  }

  private onCollide(ev: Phaser.Physics.Matter.Events.CollisionStartEvent): void {
    for (const pair of ev.pairs) {
      for (const [a, b] of [[pair.bodyA, pair.bodyB], [pair.bodyB, pair.bodyA]] as const) {
        const box = this.pool.of(a as MatterJS.BodyType);
        if (!box || this.state === 'over') continue;
        if (b.label === 'water') this.splashed(box);
        else if (box.state === 'fall') this.landed(box);
      }
    }
  }

  private landed(box: Box): void {
    box.state = 'rest';
    const m = this.matter.body;
    const v = m.getVelocity(box.body);
    m.setVelocity(box.body, { x: v.x * CUSHION, y: v.y });
    const offset = box.body.position.x - box.supportX;
    const r = dropScore(offset, this.combo);
    this.combo = r.combo;
    this.score += r.points;
    this.n++;
    if (r.clean) {
      // A clean drop squares up: the container slides most of the way onto the one below.
      m.setPosition(box.body, { x: box.body.position.x - offset * 0.7, y: box.body.position.y });
      m.setAngle(box.body, 0);
      m.setAngularVelocity(box.body, 0);
    }
    const { x, y } = box.body.position;
    this.fx.dust(x, y + BOX_H / 2);
    this.fx.pop(r.clean ? `CLEAN +${r.points}` : '+1', x, y - 24, this.zoom, r.clean ? '#fff0a8' : '#ffffff');
    this.cameras.main.shake(80, 0.0012);
    this.publish();
    this.state = 'settle';
    this.settleAt = this.time.now + SETTLE_MS;
  }

  private splashed(box: Box): void {
    this.fx.splash(box.body.position.x, true);
    this.fail(box.state === 'fall' ? 'Overboard' : 'Toppled');
  }

  private fail(reason: string): void {
    if (this.state === 'over') return;
    this.state = 'over';
    this.combo = 0;
    this.registry.set(REG.reason, reason);
    this.cameras.main.shake(220, 0.004);
    this.endTimer = this.time.delayedCall(1300, () => this.finish(reason));
  }

  private finish(reason: string): void {
    this.state = 'over';
    this.registry.set(REG.reason, reason);
    const res = this.ctx.flow.over(this.score);
    this.registry.set(REG.result, res);
  }

  /** After a landing has had time to settle: judge the stack, then bring the crane up for the next. */
  private settled(): void {
    const rest = this.pool.live().filter((b) => b.state === 'rest');
    const top = rest.reduce((t, b) => Math.min(t, b.body.bounds.min.y), 0);
    if (this.n >= 3 && -top < this.n * BOX_H * 0.45) return this.fail('Toppled');
    if (this.n >= MAX_BOXES) return this.finish('Harbour full');
    const high = rest.reduce<Box | null>((h, b) => (!h || b.body.bounds.min.y < h.body.bounds.min.y ? b : h), null);
    this.surface = top;
    this.topX = high ? high.body.position.x : 0;
    this.railTarget = top - (CABLE_LEN + BOX_H + GAP);
    this.state = 'reload';
    this.tweens.add({ targets: this.cableA, v: 0, duration: 160 });
    this.tweens.add({
      targets: this.crane,
      x: Phaser.Math.Clamp(this.topX, -RAIL_X, RAIL_X),
      y: this.railTarget,
      duration: 700,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (this.state === 'reload') this.hang();
      },
    });
  }

  private craneView(now: number): CraneView {
    const h = this.crane.held;
    const age = (now - this.armedAt) / 1000;
    const v = h ? this.matter.body.getVelocity(h.body) : { x: 0, y: 0 };
    const p = h ? h.body.position : { x: 0, y: 0 };
    return {
      armed: this.state === 'hang' && !!h && age > 0.25,
      serial: this.serial,
      age,
      body: { x: p.x, y: p.y, vx: v.x * 60, vy: v.y * 60 },
      groundY: this.surface - BOX_H / 2,
      aimX: this.topX + aimError(this.seed, this.n),
      memo: this.memo,
    };
  }

  override update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    const view = this.craneView(time);
    this.wind = windAt(this.n);
    this.gust = Math.sin(time / 900) * 0.7 + Math.sin(time / 370 + 2) * 0.3;
    if (this.state === 'hang') {
      const intent = this.ctx.flow.auto ? think(view) : this.human.read();
      if (intent.drop) {
        this.grabbed = this.crane.release();
        this.state = 'fall';
      }
    } else if (this.state === 'settle' && time >= this.settleAt) this.settled();
    else if (this.state === 'fall' && this.grabbed && this.grabbed.body.position.y > WATER_Y + 160) this.fail('Overboard');
    this.crane.draw(this.cableA.v);
    this.backdrop.update({ time, dt, bob: this.bob.v, railY: this.crane.y, gust: this.gust, wind: this.wind, camY: this.cameras.main.midPoint.y });
    this.fx.spray(dt, this.wind, this.gust, 0);
    this.registry.set(REG.wind, this.wind);
    this.registry.set(REG.gust, this.gust);
    this.follow(dt);
  }

  /** The camera rises with the crane and zooms out a little as the stack grows. */
  private follow(dt: number): void {
    const k = 1 - Math.exp(-dt * 3.5);
    const wantH = Math.min(524, 300 + 7 * Math.min(this.n, 32));
    this.rectY += (this.railTarget - 46 - this.rectY) * k;
    this.rectH += (wantH - this.rectH) * k;
    this.zoom = fitCamera(this.cameras.main, { x: -210, y: this.rectY, width: 420, height: this.rectH });
  }
}
