// Thermals world scene: fixed-origin flight, camera lookahead, rounds, pickups
import * as Phaser from 'phaser';
import { onResize } from '../../shared/game/view.ts';
import { think } from './autopilot.ts';
import { LANTERN_POINTS, REG, type GameCtx } from './ctx.ts';
import { gaugeAt, launch, step, type Glider } from './flight.ts';
import { HumanInput } from './input.ts';
import { Land } from './land.ts';
import { Sky } from './sky.ts';
import { heightAt, liftAt, thermalsIn, type Thermal } from './terrain.ts';
import { makeTextures } from './textures.ts';
import type { View } from './view.ts';

/** The world rectangle every screen shows at least: wide enough to see what is coming. */
const SAFE_W = 820;
const SAFE_H = 500;
/** Scene x never passes this: past it the origin moves back by REBASE. */
const REBASE_AT = 6000;
const REBASE = 4000;
const PICKUP = 40;
const CLOCK = 1 / 60;

export class World extends Phaser.Scene {
  private ctx: GameCtx;
  private sky!: Sky;
  private land!: Land;
  private human!: HumanInput;
  private plane!: Phaser.GameObjects.Image;
  private trail!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private puff!: Phaser.GameObjects.Particles.ParticleEmitter;
  private g: Glider = launch(0, -40);
  private state: 'fly' | 'crashed' = 'fly';
  private seed = 1;
  private rounds = 0;
  private base = 0;
  private flown = 0;
  private lanterns = 0;
  private metres = 0;
  private lift = 0;
  private zoom = 1;
  private camOff = 0;
  private camY = 0;
  private fresh = true;
  private thermals: Thermal[] = [];
  private endTimer: Phaser.Time.TimerEvent | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    makeTextures(this);
    const preview = this.ctx.stage.preview;
    this.sky = new Sky(this, preview);
    this.land = new Land(this);
    this.human = new HumanInput(this);
    this.trail = this.add
      .particles(0, 0, 'th-dot', {
        emitting: false,
        maxAliveParticles: 44,
        lifespan: 650,
        scale: { start: 0.7, end: 0.1 },
        alpha: { start: 0.55, end: 0 },
        tint: 0xfff2e0,
      })
      .setDepth(12);
    this.sparks = this.add
      .particles(0, 0, 'th-dot', {
        emitting: false,
        maxAliveParticles: 60,
        lifespan: { min: 400, max: 800 },
        speed: { min: 50, max: 190 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: 0xffd36b,
        blendMode: 'ADD',
      })
      .setDepth(12);
    this.puff = this.add
      .particles(0, 0, 'th-dot', {
        emitting: false,
        maxAliveParticles: 40,
        lifespan: { min: 500, max: 1000 },
        speed: { min: 20, max: 110 },
        angle: { min: 200, max: 340 },
        gravityY: 120,
        scale: { start: 1.1, end: 0.2 },
        alpha: { start: 0.7, end: 0 },
        tint: 0xd9c6b0,
      })
      .setDepth(12);
    this.plane = this.add.image(0, 0, 'th-glider').setDepth(13);
    onResize(this, () => {
      const cam = this.cameras.main;
      this.zoom = Math.min(cam.width / SAFE_W, cam.height / SAFE_H);
      cam.setZoom(this.zoom);
    });
    const off = this.ctx.flow.on((p) => {
      if (p !== 'over') this.resetRound(p === 'play');
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.resetRound(false);
    this.scene.launch('hud');
  }

  /** A fresh flight from the launch hill: new seed, the origin back at zero, nothing left over. */
  private resetRound(human: boolean): void {
    // A stale end-of-round timer must not score the new run.
    this.endTimer?.remove(false);
    this.endTimer = null;
    this.tweens.killTweensOf(this.plane);
    for (const e of [this.trail, this.sparks, this.puff]) e.killAll();
    this.land.reset();
    this.rounds++;
    this.seed = this.rounds * 7919 + 13;
    this.base = 0;
    this.g = launch(0, -40);
    this.state = 'fly';
    this.flown = 0;
    this.lanterns = 0;
    this.metres = 0;
    this.lift = 0;
    this.fresh = true;
    if (human) this.human.rearm();
    this.plane.setAlpha(1).setScale(1);
    this.registry.set(REG.result, null);
    this.publish(true);
  }

  private score(): number {
    return this.metres + this.lanterns * LANTERN_POINTS;
  }

  private publish(force = false): void {
    const reg = this.registry;
    const set = (key: string, value: unknown): void => {
      if (force || reg.get(key) !== value) reg.set(key, value);
    };
    set(REG.score, this.score());
    set(REG.metres, this.metres);
    set(REG.lanterns, this.lanterns);
    set(REG.speed, Math.round(gaugeAt(this.g.v) * 50) / 50);
    set(REG.stalled, this.g.stalled && this.state === 'fly');
    set(REG.lifted, this.lift > 40);
  }

  override update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    if (this.state === 'fly') this.fly(dt);
    this.frame(time, dt);
  }

  /** Advances the glider by `dt`, in sub-steps no longer than 1/60 s, and checks the ground. */
  private fly(dt: number): void {
    const { flow } = this.ctx;
    const g0 = this.g;
    const view = { glider: g0, seed: this.seed, startX: 0, t: this.flown, lift: this.lift };
    const hold = (flow.auto ? think(view) : this.human.read()).hold;
    const n = Math.max(1, Math.ceil(dt / CLOCK));
    const h = dt / n;
    for (let i = 0; i < n && this.state === 'fly'; i++) {
      this.lift = liftAt(this.thermals, this.g.x, this.g.y);
      this.g = step(this.g, { hold, lift: this.lift }, h);
      this.flown += h;
      if (this.g.y + 7 > heightAt(this.g.x + 6, this.seed)) this.crash();
    }
    this.metres = Math.max(0, Math.floor(this.g.x / 10));
    if (this.state === 'fly') this.collect();
    if (this.g.x - this.base > REBASE_AT) this.rebase();
  }

  private collect(): void {
    for (const l of this.land.live) {
      if (this.land.taken.has(l.id)) continue;
      if (Math.hypot(l.x - this.g.x, l.y - this.g.y) > PICKUP) continue;
      this.land.taken.set(l.id, l.x);
      this.lanterns++;
      this.sparks.emitParticleAt(l.x - this.base, l.y, 16);
    }
  }

  /** Moves the origin forward: every scene coordinate shrinks, particles in flight included. */
  private rebase(): void {
    this.base += REBASE;
    const shift = (p: Phaser.GameObjects.Particles.Particle): void => {
      p.x -= REBASE;
    };
    for (const e of [this.trail, this.sparks, this.puff, ...this.land.emitters]) e.forEachAlive(shift, this);
  }

  private crash(): void {
    this.state = 'crashed';
    const x = this.g.x - this.base;
    this.puff.emitParticleAt(x, this.g.y + 6, 22);
    this.cameras.main.shake(180, 0.004);
    this.tweens.add({ targets: this.plane, angle: this.plane.angle + 38, alpha: 0.0, duration: 900, delay: 200, ease: 'Sine.easeIn' });
    this.endTimer = this.time.delayedCall(this.ctx.flow.auto ? 1500 : 1100, () => this.finish());
  }

  private finish(): void {
    this.endTimer = null;
    const score = this.score();
    this.publish(true);
    const r = this.ctx.flow.over(score);
    this.registry.set(REG.result, r);
  }

  /** Camera, scenery and the glider's picture, every frame. */
  private frame(time: number, dt: number): void {
    const cam = this.cameras.main;
    const vw = cam.width / this.zoom;
    const vh = cam.height / this.zoom;
    const { g } = this;
    const ahead = vw * 0.2 + (g.v - 250) * 0.25;
    const ground = heightAt(g.x + 160, this.seed);
    const wantY = Math.min(g.y + vh * 0.08, ground - vh * 0.27);
    if (this.fresh) {
      this.camOff = ahead;
      this.camY = wantY;
      this.fresh = false;
    } else if (this.state === 'fly') {
      this.camOff += (ahead - this.camOff) * (1 - Math.exp(-dt * 3));
      this.camY += (wantY - this.camY) * (1 - Math.exp(-dt * 4));
    }
    const cx = g.x + this.camOff - this.base;
    cam.centerOn(cx, this.camY);
    const v: View = {
      left: cx - vw / 2,
      top: this.camY - vh / 2,
      width: vw,
      height: vh,
      zoom: this.zoom,
      base: this.base,
      dist: g.x,
      time,
      dt,
      seed: this.seed,
      preview: this.ctx.stage.preview,
    };
    const vp = { l: this.base + v.left, r: this.base + v.left + vw };
    this.thermals = thermalsIn(vp.l - 300, vp.r + 300, this.seed);
    this.sky.update(v, this.camY);
    this.land.update(v, this.thermals, vp);
    const wobble = g.stalled && this.state === 'fly' ? Math.sin(time / 28) * 0.07 : 0;
    if (this.state === 'fly') {
      this.plane.setPosition(g.x - this.base, g.y).setRotation(g.g * 0.9 + wobble);
      const tail = 30;
      this.trail.emitParticleAt(g.x - this.base - Math.cos(g.g) * tail, g.y - Math.sin(g.g) * tail + 4, 1);
    } else {
      this.plane.setPosition(g.x - this.base, Math.min(g.y, heightAt(g.x, this.seed) - 4));
    }
    this.publish();
  }
}
