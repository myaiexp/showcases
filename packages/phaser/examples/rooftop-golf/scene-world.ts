// Rooftop Golf world: the hole in play, shots, hazards, the round's rules and the camera
import * as Phaser from 'phaser';
import { onResize, type Screen } from '../../shared/game/view.ts';
import { newMemo, think, type AutoView } from './autopilot.ts';
import { Ball } from './ball.ts';
import { fitHole } from './camera.ts';
import { REG, type Banner, type GameCtx } from './ctx.ts';
import { Course } from './course.ts';
import { Fx } from './fx.ts';
import { HOLES, PARS } from './holes.ts';
import { HumanInput, NO_INTENT } from './input.ts';
import { TILE } from './layout.ts';
import { makeProps } from './props.ts';
import { card, MAX_SPEED, scoreWord, toScore } from './shot.ts';
import { BALL_R, makeTextures } from './textures.ts';

type State = 'ready' | 'roll' | 'sunk' | 'hazard' | 'between' | 'done';
/** Strokes over par at which the ball is picked up. */
const PICK_UP = 5;

export class World extends Phaser.Scene {
  private ctx: GameCtx;
  private course!: Course;
  private ball!: Ball;
  private fx!: Fx;
  private human!: HumanInput;
  private city!: Phaser.GameObjects.TileSprite;
  private state: State = 'between';
  private hole = 0;
  private strokes = 0;
  private card: (number | null)[] = [];
  private lastRest = { x: 0, y: 0 };
  private rounds = 0;
  private bannerId = 0;
  private zoomCss = 1;
  private screen: Screen = { width: 1, height: 1, res: 1 };
  private memo = newMemo();
  private pending: Phaser.Time.TimerEvent | null = null;
  private sandTick = 0;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    makeTextures(this);
    makeProps(this);
    this.city = this.add.tileSprite(0, 0, 7000, 5000, 'rg-city').setTileScale(1.5).setDepth(-10);
    this.course = new Course(this, this.ctx.stage.preview);
    this.ball = new Ball(this, {
      rest: () => this.onRest(),
      moved: () => this.onMoved(),
      water: () => this.onWater(),
      sink: () => this.onSink(),
      lip: () => this.onLip(),
      warp: (from, to) => this.onWarp(from, to),
    });
    this.fx = new Fx(this);
    this.human = new HumanInput(this, {
      ball: () => this.ball,
      scale: () => this.zoomCss,
      gate: () => this.ctx.flow.phase === 'play' && this.state === 'ready',
    });
    const body = this.ball.host;
    this.physics.add.collider(body, this.course.walls);
    this.physics.add.collider(body, this.course.movers);
    this.physics.add.overlap(this.ball.probe, this.course.zones, (_p, z) => this.ball.touch(z as Phaser.GameObjects.GameObject));
    const step = (dt: number): void => this.onStep(dt);
    this.physics.world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, step);
    const off = this.ctx.flow.on((p) => {
      if (p !== 'over') this.resetRound();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      this.physics.world.off(Phaser.Physics.Arcade.Events.WORLD_STEP, step);
    });
    onResize(this, (s) => {
      this.screen = s;
      this.fit();
    });
    this.resetRound();
    this.scene.launch('hud');
  }

  /** Runs a callback after `ms` on the scene clock; one at a time, and a new round drops it. */
  private after(ms: number, fn: () => void): void {
    this.pending?.remove(false);
    this.pending = this.time.delayedCall(ms, fn);
  }

  private resetRound(): void {
    this.pending?.remove(false);
    this.pending = null;
    this.cameras.main.resetFX();
    this.rounds++;
    this.card = PARS.map(() => null);
    this.registry.set(REG.result, null);
    this.loadHole(0);
    if (this.rounds > 1) this.cameras.main.fadeIn(300, 11, 14, 27);
  }

  private loadHole(i: number): void {
    this.hole = i;
    this.strokes = 0;
    this.course.load(i);
    const t = this.course.tee;
    this.lastRest = { x: t.x, y: t.y };
    this.tweens.killTweensOf([this.ball.sprite, this.ball.blob]);
    this.ball.place(t.x, t.y);
    this.fx.clear();
    this.state = 'ready';
    const r = this.course.rect;
    this.city.setPosition(r.width / 2, r.height / 2).setTilePosition(r.width / 2 / 1.5, r.height / 2 / 1.5);
    this.human.face(Math.atan2(this.course.cup.y - t.y, this.course.cup.x - t.x));
    this.fit();
    this.publish();
    if (!this.ctx.stage.preview) this.banner(`Hole ${i + 1}`, `${HOLES[i]!.name} \u00b7 Par ${HOLES[i]!.par}`, 'plain');
  }

  private fit(): void {
    const l = this.course.layout;
    if (l) this.zoomCss = fitHole(this.cameras.main, l, this.screen, this.ctx.stage.preview);
  }

  private publish(): void {
    this.registry.set(REG.hole, this.hole);
    this.registry.set(REG.strokes, this.strokes);
    this.registry.set(REG.card, [...this.card]);
  }

  private banner(text: string, sub: string, tone: Banner['tone']): void {
    this.registry.set(REG.banner, { id: ++this.bannerId, text, sub, tone } satisfies Banner);
  }

  private shoot(angle: number, power: number): void {
    const v = power * MAX_SPEED;
    this.strokes++;
    this.state = 'roll';
    this.ball.launch(Math.cos(angle) * v, Math.sin(angle) * v);
    this.fx.clear();
    this.fx.pop(this.ball.x, this.ball.y, 4);
    this.publish();
  }

  private onStep(dt: number): void {
    this.ball.step(dt, this.course);
    const r = this.course.rect;
    const m = TILE;
    if (this.state === 'roll' && (this.ball.x < -m || this.ball.y < -m || this.ball.x > r.width + m || this.ball.y > r.height + m)) {
      this.ball.place(this.lastRest.x, this.lastRest.y);
      this.onRest();
    }
  }

  private onMoved(): void {
    if (this.state === 'ready') this.state = 'roll';
  }

  private onRest(): void {
    if (this.state !== 'roll' && this.state !== 'ready') return;
    this.lastRest = { x: this.ball.x, y: this.ball.y };
    this.state = 'ready';
    const par = PARS[this.hole]!;
    if (this.strokes >= par + PICK_UP) {
      this.state = 'sunk';
      this.ball.hold();
      this.record('Pick up', 'bad');
    }
  }

  private onWater(): void {
    if (this.state !== 'roll' && this.state !== 'ready') return;
    this.state = 'hazard';
    this.ball.hold();
    this.strokes++;
    this.fx.splash(this.ball.x, this.ball.y);
    this.publish();
    this.banner('Splash', '+1 stroke', 'bad');
    this.tweens.add({ targets: [this.ball.sprite, this.ball.blob], scale: 0, alpha: 0, duration: 200 });
    this.after(750, () => {
      if (this.strokes >= PARS[this.hole]! + PICK_UP) {
        this.record('Pick up', 'bad');
        return;
      }
      this.ball.place(this.lastRest.x, this.lastRest.y);
      this.ball.sprite.setScale(0);
      this.tweens.add({ targets: this.ball.sprite, scale: (BALL_R * 2) / 108, duration: 220, ease: 'Back.easeOut' });
      this.state = 'ready';
    });
  }

  private onLip(): void {
    this.fx.pop(this.ball.x, this.ball.y, 6);
    this.banner('Lip out', '', 'plain');
  }

  private onWarp(from: { x: number; y: number }, to: { x: number; y: number }): void {
    this.fx.pop(from.x, from.y, 16);
    this.fx.pop(to.x, to.y, 16);
    this.lastRest = { x: to.x, y: to.y };
  }

  private onSink(): void {
    if (this.state !== 'roll' && this.state !== 'ready') return;
    this.state = 'sunk';
    this.ball.hold();
    const c = this.course.cup;
    this.tweens.add({ targets: this.ball.sprite, x: c.x, y: c.y, scale: 0.05, duration: 280, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.ball.blob, x: c.x, y: c.y, scale: 0, alpha: 0, duration: 280 });
    this.tweens.add({ targets: this.course.flagImage, scale: 0.62, duration: 160, yoyo: true, delay: 260 });
    this.fx.pop(c.x, c.y, 18);
    const par = PARS[this.hole]!;
    const ace = this.strokes === 1;
    if (ace) {
      this.fx.confetti(c.x, c.y);
      this.cameras.main.flash(320, 255, 240, 200);
      this.cameras.main.shake(260, 0.004);
    }
    this.record(scoreWord(this.strokes, par), ace ? 'ace' : this.strokes < par ? 'good' : this.strokes === par ? 'plain' : 'bad');
  }

  /** Books the hole's strokes and moves on to the next hole, or ends the round. */
  private record(word: string, tone: Banner['tone']): void {
    this.card[this.hole] = this.strokes;
    this.publish();
    const par = PARS[this.hole]!;
    const d = this.strokes - par;
    this.banner(word, `${this.strokes} stroke${this.strokes === 1 ? '' : 's'} \u00b7 ${d === 0 ? 'level' : d > 0 ? `${d} over` : `${-d} under`} par`, tone);
    const last = this.hole === HOLES.length - 1;
    this.after(tone === 'ace' ? 2300 : 1600, () => {
      if (last) this.endRound();
      else this.nextHole();
    });
  }

  private nextHole(): void {
    this.state = 'between';
    this.cameras.main.fadeOut(240, 11, 14, 27);
    this.after(280, () => {
      this.loadHole(this.hole + 1);
      this.cameras.main.fadeIn(260, 11, 14, 27);
    });
  }

  private endRound(): void {
    this.state = 'done';
    const flow = this.ctx.flow;
    const finish = (): void => {
      const c = card(this.card, PARS);
      const res = flow.over(toScore(c.over));
      if (flow.phase === 'over') this.registry.set(REG.result, res);
    };
    if (flow.auto) {
      this.cameras.main.fadeOut(380, 11, 14, 27);
      this.after(440, finish);
    } else finish();
  }

  override update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    const flow = this.ctx.flow;
    this.course.update(time, dt);
    this.ball.follow(dt);
    this.fx.wind(this.course.fans, dt);
    if (this.ball.state === 'roll' && this.ball.inSand && (this.sandTick = (this.sandTick + 1) % 3) === 0) this.fx.sand(this.ball.x, this.ball.y);
    const ready = this.state === 'ready';
    let intent = NO_INTENT;
    if (flow.auto) {
      const view: AutoView = {
        ready,
        now: time,
        ball: this.ball,
        layout: this.course.layout,
        hole: this.hole,
        strokes: this.strokes,
        seed: this.rounds * 7919 + 13,
        memo: this.memo,
      };
      intent = think(view);
    } else intent = this.human.read(dt);
    if (ready && intent.fire) this.shoot(intent.angle, intent.power);
    else if (ready && intent.aim) this.fx.drawAim(this.ball.x, this.ball.y, intent.angle, intent.power, this.zoomCss);
    else this.fx.clear();
  }
}
