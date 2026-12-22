// Moth world scene: Matter table, balls, rules, camera and the round
import * as Phaser from 'phaser';
import { fitCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { think, newMemory, PULL_FULL_MS, type BallView, type View } from './autopilot.ts';
import { Balls, type Ball } from './balls.ts';
import { REG, type GameCtx } from './ctx.ts';
import { Dress } from './dress.ts';
import { seeded } from '@/random.ts';
import { BUMPERS, H, SLINGS, TUNE, W } from './geometry.ts';
import { HumanInput, type Intent } from './input.ts';
import { followY, layoutFor, type Layout } from './layout.ts';
import { buildTable, capSpeed, driveFlipper, kickAway, type Mods, type Table as Built } from './physics.ts';
import { createTable, type TableEvent } from './table.ts';
import { buildTextures } from './textures.ts';

const POOL = 2;
const MAX_AUTO_ROUND_MS = 150000;

export class World extends Phaser.Scene {
  private ctx: GameCtx;
  private rules = createTable();
  private built!: Built;
  private balls!: Balls;
  private dress!: Dress;
  private human!: HumanInput;
  private view: View;
  private layout: Layout = { follow: false, zoom: 1, left: 0, right: 0 };
  private screen: Screen = { width: 1, height: 1, res: 1 };
  private held = { left: false, right: false };
  private pullMs = 0;
  private waitMs = 0;
  private spin = 0;
  private spinV = 0;
  private roundMs = 0;
  private camY = H / 2;
  private frozen = false;
  private ending: Phaser.Time.TimerEvent | null = null;
  private bankTimer: Phaser.Time.TimerEvent | null = null;
  private toastId = 0;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
    const balls: BallView[] = [];
    for (let i = 0; i < POOL; i++) balls.push({ x: 0, y: 0, vx: 0, vy: 0, inLane: false });
    this.view = { time: 0, balls, count: 0, pullMs: 0, waitMs: 0, mem: newMemory(seeded(1)) };
  }

  private get mods(): Mods {
    return this.matter as unknown as Mods;
  }

  create(): void {
    buildTextures(this);
    // A gentle tilt: real gravity would drop the ball down the table in a second.
    this.matter.world.setGravity(0, 1, TUNE.gravity);
    this.dress = new Dress(this);
    this.built = buildTable(this.mods, this.matter.world, POOL);
    this.balls = new Balls(this, this.mods, this.built.balls);
    this.human = new HumanInput(this, () => this.ctx.flow.phase === 'play' && !this.frozen, () => !!this.balls.inLane());
    const world = this.matter.world;
    world.on('beforeupdate', this.beforeStep, this);
    world.on('collisionstart', this.onContact, this);
    const off = this.ctx.flow.on((phase) => (phase === 'over' ? this.freeze() : this.startRound()));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      world.off('beforeupdate', this.beforeStep, this);
      world.off('collisionstart', this.onContact, this);
    });
    onResize(this, (s) => {
      this.screen = s;
      this.layout = layoutFor(s.width, s.height);
      const cam = this.cameras.main;
      if (this.layout.follow) {
        // Too short to read the whole table: a readable zoom that follows the ball.
        cam.setZoom(this.layout.zoom * s.res).centerOn(W / 2, this.camY);
      } else fitCamera(cam, { x: 0, y: 0, width: W, height: H }, 14);
    });
    this.startRound();
    this.scene.launch('hud');
  }

  private startRound(): void {
    this.ending?.remove();
    this.ending = null;
    this.bankTimer?.remove();
    this.bankTimer = null;
    this.camY = H - 160;
    this.rules.reset();
    this.balls.parkAll();
    this.balls.serve(this.balls.list[0]!);
    this.dress.resetRound();
    this.human.clear();
    this.view.mem = newMemory(seeded(this.ctx.flow.phase === 'play' ? 7 : 1 + Math.floor(this.time.now) % 997));
    this.pullMs = this.waitMs = this.roundMs = 0;
    this.spinV = 0;
    this.frozen = false;
    this.registry.set(REG.result, null);
    this.built.targets.forEach((t) => (t.isSensor = false));
  }

  private freeze(): void {
    this.frozen = true;
    this.held.left = this.held.right = false;
  }

  private toast(text: string): void {
    this.registry.set(REG.toast, { id: ++this.toastId, text });
  }

  private beforeStep(): void {
    this.built.flippers.forEach((f, i) => driveFlipper(this.mods, f, i === 0 ? this.held.left : this.held.right));
    for (const b of this.balls.list) if (b.mode === 'play' || b.mode === 'lane') capSpeed(this.mods, b.body);
  }

  private onContact(event: { pairs: { bodyA: MatterJS.BodyType; bodyB: MatterJS.BodyType }[] }): void {
    for (const pair of event.pairs) {
      const a = this.balls.ofBody(pair.bodyA);
      const b = this.balls.ofBody(pair.bodyB);
      if (a && !b) this.touch(a, pair.bodyB.parent.label);
      else if (b && !a) this.touch(b, pair.bodyA.parent.label);
    }
  }

  private touch(ball: Ball, what: string): void {
    if (ball.mode !== 'play' && ball.mode !== 'lane') return;
    const [kind, arg] = what.split(':');
    const i = Number(arg);
    const rules = this.rules;
    if (kind === 'bumper') {
      const p = BUMPERS[i]!;
      kickAway(this.mods, ball.body, p.x, p.y, TUNE.bumperKick);
      this.dress.bumper(i, p.x, p.y);
      rules.hit('bumper');
    } else if (kind === 'sling') {
      const k = SLINGS[i]!.kick;
      this.mods.body.setVelocity(ball.body, { x: k[0] * TUNE.slingKick, y: k[1] * TUNE.slingKick });
      this.dress.sling(i);
      rules.hit('sling');
    } else if (kind === 'target') {
      // The bank is standing back up after lighting the lantern: hits do not count yet.
      if (!rules.state.down[i] && !this.bankTimer) {
        const ev = rules.hit(`target:${i}`);
        this.dress.target(i, true);
        this.built.targets[i]!.isSensor = true;
        if (ev.length) this.handle(ev, ball);
      }
    } else if (kind === 'lane') rules.hit(what);
    else if (kind === 'spinner') this.spinV = Math.min(0.7, this.spinV + ball.body.speed * 0.05);
    else if (kind === 'lock' && ball.mode === 'play') this.lock(ball);
    else if (kind === 'drain') this.drain(ball);
  }

  private lock(ball: Ball): void {
    const ev = this.rules.hit('lock');
    if (!ev.length) return;
    if (ev.some((e) => e.type === 'multiball')) {
      const other = this.balls.held();
      if (other) this.balls.release(other, -1);
      this.balls.release(ball, 1);
      this.dress.lantern();
    } else {
      this.balls.hold(ball, 0);
      const next = this.balls.free();
      if (next) this.balls.serve(next);
    }
    this.handle(ev, ball);
  }

  private drain(ball: Ball): void {
    this.balls.park(ball);
    this.handle(this.rules.drain(), ball);
  }

  private handle(events: TableEvent[], ball: Ball): void {
    for (const e of events) {
      if (e.type === 'ballSave' || e.type === 'ball') {
        this.balls.serve(ball);
        this.waitMs = 0;
        if (e.type === 'ballSave') this.toast('Ball saved');
      } else if (e.type === 'lantern') {
        this.dress.lantern();
        this.toast('Lantern lit');
        // The bank stands back up a moment after it lights the lantern.
        this.bankTimer?.remove();
        this.bankTimer = this.time.delayedCall(650, () => {
          this.bankTimer = null;
          this.built.targets.forEach((t) => (t.isSensor = false));
          this.dress.resetRound();
        });
      } else if (e.type === 'lanes') this.toast('Bonus up');
      else if (e.type === 'lock' && !events.some((x) => x.type === 'multiball')) this.toast('Moth caught');
      else if (e.type === 'multiball') this.toast('Moth swarm');
      else if (e.type === 'over') {
        this.ending?.remove();
        this.ending = this.time.delayedCall(1100, () => this.finish());
      }
    }
  }

  private finish(): void {
    this.ending = null;
    this.registry.set(REG.result, this.ctx.flow.over(this.rules.state.score));
  }

  private frame(time: number): Intent {
    const v = this.view;
    v.time = time;
    v.count = 0;
    for (const b of this.balls.list) {
      if (b.mode === 'off' || b.mode === 'held') continue;
      const e = v.balls[v.count++]!;
      e.x = b.body.position.x;
      e.y = b.body.position.y;
      e.vx = b.body.velocity.x;
      e.vy = b.body.velocity.y;
      e.inLane = b.mode === 'lane';
    }
    v.pullMs = this.pullMs;
    v.waitMs = this.waitMs;
    return this.ctx.flow.auto ? think(v) : this.human.read();
  }

  override update(time: number, delta: number): void {
    const dt = Math.min(delta, 50);
    const intent = this.frame(time);
    if (this.frozen) intent.left = intent.right = intent.pull = false;
    this.held.left = intent.left;
    this.held.right = intent.right;
    if (this.ctx.flow.phase === 'attract') this.roundMs += dt;
    const lane = this.balls.inLane();
    // The plunger runs on wall time so a slow frame rate does not stall the autopilot's shot.
    const wall = Math.min(delta, 250);
    this.waitMs = lane ? this.waitMs + wall : 0;
    if (intent.pull && lane) this.pullMs = Math.min(PULL_FULL_MS, this.pullMs + wall);
    else if (this.pullMs > 0) {
      if (lane) {
        this.balls.launch(lane, this.pullMs > 60 ? this.pullMs / PULL_FULL_MS : 0.12);
        this.rules.launch();
      }
      this.pullMs = 0;
    }
    this.upkeep(dt);
    // The spinner turns while it has speed; every half turn scores.
    const before = Math.floor(this.spin / Math.PI);
    this.spin += this.spinV * (dt / 16.7);
    this.spinV *= Math.pow(0.985, dt / 16.7);
    for (let n = Math.floor(this.spin / Math.PI) - before; n > 0; n--) this.rules.hit('spinner');
    for (const e of this.rules.tick(dt)) if (e.type === 'saveEnd') this.toast('Ball save over');
    if (this.ctx.flow.phase === 'attract' && this.roundMs > MAX_AUTO_ROUND_MS && !this.ending) this.finish();
    this.balls.sync();
    this.dress.update(time, this.built.flippers, this.rules.state, this.spin, this.pullMs / PULL_FULL_MS);
    this.publish();
    this.follow();
  }

  /** Stuck balls get a nudge, a ball that settles back in the lane is ready to plunge again. */
  private upkeep(dt: number): void {
    const rand = this.view.mem.rand;
    for (const b of this.balls.list) {
      if (b.mode !== 'play') continue;
      const { x, y } = b.body.position;
      if (b.body.speed < 0.35) b.still += dt;
      else b.still = 0;
      if (x > 332 && y > 600 && b.still > 400) b.mode = 'lane';
      else if (b.still > 1800) {
        this.mods.body.setVelocity(b.body, { x: (rand() - 0.5) * 8, y: -5 - rand() * 3 });
        b.still = 0;
      }
      if (y > H + 140 || x < -40 || x > W + 40 || y < -60) this.drain(b);
    }
  }

  private publish(): void {
    const s = this.rules.state;
    const set = (k: string, v: unknown): void => void (this.registry.get(k) !== v && this.registry.set(k, v));
    set(REG.score, s.score);
    set(REG.ball, Math.min(s.ball, 3));
    set(REG.mult, s.mult);
    set(REG.multiball, s.multiball);
    set(REG.lane, !!this.balls.inLane() && !this.frozen);
  }

  private follow(): void {
    if (!this.layout.follow) return;
    let y = -1;
    let vy = 0;
    for (const b of this.balls.list) {
      if ((b.mode === 'play' || b.mode === 'lane') && b.body.position.y > y) {
        y = b.body.position.y;
        vy = b.body.velocity.y;
      }
    }
    if (y < 0) return;
    const viewH = this.screen.height / this.layout.zoom;
    this.camY += (followY(y, vy, viewH) - this.camY) * 0.22;
    this.cameras.main.centerOn(W / 2, this.camY);
  }
}
