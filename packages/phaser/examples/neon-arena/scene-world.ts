// Neon Arena's world scene: the player, shooting, collisions and the round's life cycle
import * as Phaser from 'phaser';
import { Arena } from './arena.ts';
import { think } from './autopilot.ts';
import { Bolt, Enemy, Pickup, acquire, arcade, cull, pool } from './entities.ts';
import { Fx } from './fx.ts';
import { Human } from './input.ts';
import { Run, SHIELD_TIME, SPREAD_TIME } from './run.ts';
import { makeTextures } from './textures.ts';
import { BOLT_SPEED, COLOR, SIZE, type GameCtx, type HudState, type Intent, type Mover, type View } from './types.ts';
import { fitCamera, onResize } from '../../shared/game/view.ts';
import { fillView, leanCamera } from './look.ts';

/** World units of arena the camera keeps in view along the screen's short side. */
const SAFE = 520;
const NOVA_R = 170;
const SPEED = 270;

export class World extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private fx!: Fx;
  private arena!: Arena;
  private human!: Human;
  private player!: Phaser.Physics.Arcade.Image;
  private ring!: Phaser.GameObjects.Image;
  private bolts!: Phaser.Physics.Arcade.Group;
  private readonly run = new Run();
  private readonly hud: HudState = { score: 0, mult: 1, streak: 0, wave: 0, lives: 3, shield: 0, spread: 0 };
  private readonly movers: Mover[] = Array.from({ length: 150 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, w: 1, foe: true }));
  private readonly view: View = {
    px: 0,
    py: 0,
    pvx: 0,
    pvy: 0,
    things: this.movers,
    n: 0,
    pickups: Array.from({ length: 4 }, () => ({ x: 0, y: 0 })),
    np: 0,
  };
  /** What the camera follows: the player plus an offset that leans toward nearby enemies. */
  private readonly focus = new Phaser.Math.Vector2(SIZE / 2, SIZE / 2);
  private readonly lean = new Phaser.Math.Vector2();
  private frozen = false;
  private needReset = false;
  private fireT = 0;
  private dying = 0;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const preview = this.ctx.flow.preview;
    makeTextures(this);
    this.physics.world.setBounds(0, 0, SIZE, SIZE);
    this.fx = new Fx(this, preview);
    this.arena = new Arena(this, this.fx);
    this.arena.onWave = (n) => {
      if (n > 1) this.run.score += 50 * (n - 1);
      this.run.wave = n;
    };
    this.bolts = pool(this, Bolt, 'bolt', 80, 4, Phaser.BlendModes.ADD);
    for (const b of this.bolts.getChildren() as Bolt[]) arcade(b).setCircle(4, 8, 0);

    this.player = this.physics.add.image(SIZE / 2, SIZE / 2, 'ship').setDepth(5);
    arcade(this.player).setCircle(9, 13, 13).setCollideWorldBounds(true);
    this.fx.glow(this.player, preview);
    this.ring = this.add.image(0, 0, 'shield').setDepth(5.5).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.human = new Human(this, this.ctx);

    this.physics.add.overlap(this.bolts, this.arena.enemies, (a, b) => this.boltHit(a as Bolt, b as Enemy));
    this.physics.add.overlap(this.player, this.arena.enemies, (_p, e) => this.touch(e as Enemy));
    this.physics.add.overlap(this.player, this.arena.ebolts, (_p, b) => {
      (b as Bolt).disableBody(true, true);
      this.struck(null);
    });
    this.physics.add.overlap(this.player, this.arena.pickups, (_p, k) => this.collect(k as Pickup));

    const cam = this.cameras.main;
    cam.setBounds(-200, -200, SIZE + 400, SIZE + 400);
    cam.startFollow(this.focus, true, 0.2, 0.2);
    onResize(this, () => fitCamera(cam, { x: 0, y: 0, width: SAFE, height: SAFE }));

    const off = this.ctx.flow.on((phase) => {
      if (phase === 'over') {
        this.frozen = true;
        this.physics.pause();
      } else {
        this.needReset = true;
      }
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.reset();
    this.scene.launch('hud');
  }

  private reset(): void {
    this.needReset = false;
    this.frozen = false;
    this.dying = 0;
    this.fireT = 0;
    this.physics.resume();
    this.run.reset();
    this.arena.reset(Math.floor(Math.random() * 1e9));
    for (const b of this.bolts.getChildren() as Bolt[]) if (b.active) b.disableBody(true, true);
    this.player.enableBody(true, SIZE / 2, SIZE / 2, true, true);
    arcade(this.player).setVelocity(0, 0);
    this.player.setAlpha(1);
    this.lean.set(0, 0);
    this.focus.set(SIZE / 2, SIZE / 2);
    this.cameras.main.centerOn(SIZE / 2, SIZE / 2);
    this.human.restart();
  }

  override update(_time: number, delta: number): void {
    if (this.needReset) this.reset();
    if (this.frozen) return;
    const dt = Math.min(delta, 50) / 1000;
    const run = this.run;
    run.tick(dt);
    if (this.player.active) {
      const intent = this.ctx.flow.auto ? think(fillView(this.view, this.movers, this.player, this.arena)) : this.human.read(this.cameras.main, this.player.x, this.player.y);
      this.drive(intent, dt);
    } else {
      this.dying -= dt;
      if (this.dying <= 0) this.finish();
    }
    cull(this.bolts, dt, SIZE);
    this.arena.update(dt, this.player.x, this.player.y);
    leanCamera(this.cameras.main, this.arena, this.player, this.lean, this.focus, dt);
    this.publish();
  }

  private drive(it: Intent, dt: number): void {
    const body = arcade(this.player);
    const k = 1 - Math.exp(-dt * 11);
    body.setVelocity(body.velocity.x + (it.mx * SPEED - body.velocity.x) * k, body.velocity.y + (it.my * SPEED - body.velocity.y) * k);
    this.player.setRotation(it.aim);
    if (Math.hypot(it.mx, it.my) > 0.2) this.fx.thrust(this.player.x, this.player.y, Math.atan2(body.velocity.y, body.velocity.x), dt);
    this.fireT -= dt;
    if (it.fire && this.fireT <= 0) {
      this.fireT = this.run.spread > 0 ? 0.15 : 0.11;
      if (this.run.spread > 0) {
        this.shoot(it.aim - 0.22);
        this.shoot(it.aim + 0.22);
      }
      this.shoot(it.aim);
    }
    const r = this.run;
    this.player.setAlpha(r.invuln > 0 && Math.floor(r.invuln * 14) % 2 === 1 ? 0.3 : 1);
    this.ring.setVisible(r.shield > 0).setPosition(this.player.x, this.player.y);
    if (r.shield > 0) this.ring.setScale(1 + Math.sin(r.shield * 6) * 0.05).setAlpha(r.shield < 2 ? (Math.sin(r.shield * 24) > 0 ? 1 : 0.3) : 0.9);
  }

  private shoot(angle: number): void {
    const b = acquire<Bolt>(this.bolts);
    b?.fire(this.player.x + Math.cos(angle) * 22, this.player.y + Math.sin(angle) * 22, angle, BOLT_SPEED, 1.05);
  }

  private boltHit(b: Bolt, e: Enemy): void {
    if (!b.active || !e.active) return;
    b.disableBody(true, true);
    e.hp--;
    if (e.hp <= 0) {
      this.defeat(e, true);
    } else {
      e.hurt = 0.06;
      e.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    }
  }

  /** Removes an enemy with a burst; a player kill scores, splits and may drop a pickup. */
  private defeat(e: Enemy, scored: boolean): void {
    const { x, y, kind, mini } = e;
    e.disableBody(true, true);
    this.fx.explode(x, y, e.spec.color, mini ? 8 : kind === 'turret' ? 48 : 18);
    if (!scored) return;
    this.run.award(e.spec.score);
    if (kind === 'splitter' && !mini) {
      this.arena.spawn('drifter', x - 16, y - 10, true);
      this.arena.spawn('drifter', x + 16, y + 10, true);
    }
    if (kind === 'turret') this.cameras.main.shake(140, 0.005);
    if (kind === 'turret' || (!mini && Math.random() < 0.08)) {
      this.arena.dropPickup(Math.random() < 0.5 ? 'spread' : 'shield', x, y);
    }
  }

  private touch(e: Enemy): void {
    if (!e.armed || !e.active || !this.player.active) return;
    this.struck(e);
  }

  /** The player was touched by an enemy (or an enemy bolt, when `e` is null). */
  private struck(e: Enemy | null): void {
    const res = this.run.hit();
    if (res === 'ignored') return;
    if (res === 'shield') {
      this.fx.jolt();
      if (e && e.kind !== 'turret') this.defeat(e, true);
      return;
    }
    this.fx.hit();
    if (res === 'dead') {
      this.die();
      return;
    }
    // A nova clears the space around the ship so the grace period is not a pile-up.
    this.fx.explode(this.player.x, this.player.y, COLOR.cyan, 26);
    for (const o of this.arena.enemies.getChildren() as Enemy[]) {
      if (o.active && Math.hypot(o.x - this.player.x, o.y - this.player.y) < NOVA_R) this.defeat(o, false);
    }
    for (const b of this.arena.ebolts.getChildren() as Bolt[]) {
      if (b.active && Math.hypot(b.x - this.player.x, b.y - this.player.y) < NOVA_R) b.disableBody(true, true);
    }
  }

  private collect(p: Pickup): void {
    if (!p.active) return;
    if (p.pick === 'shield') this.run.shield = SHIELD_TIME;
    else this.run.spread = SPREAD_TIME;
    this.fx.explode(p.x, p.y, p.pick === 'shield' ? COLOR.blue : COLOR.green, 14);
    p.disableBody(true, true);
  }

  private die(): void {
    this.fx.explode(this.player.x, this.player.y, COLOR.cyan, 70);
    this.cameras.main.shake(420, 0.014);
    this.player.disableBody(true, true);
    this.ring.setVisible(false);
    this.dying = 1.5;
  }

  private finish(): void {
    this.dying = Infinity;
    const res = this.ctx.flow.over(this.run.score);
    if (this.ctx.flow.phase === 'over') this.events.emit('result', { score: this.run.score, ...res });
  }

  private publish(): void {
    const h = this.hud;
    const r = this.run;
    h.score = r.score;
    h.mult = r.mult;
    h.streak = r.streak;
    h.wave = r.wave;
    h.lives = r.lives;
    h.shield = r.shield / SHIELD_TIME;
    h.spread = r.spread / SPREAD_TIME;
    this.events.emit('hud', h);
  }
}
