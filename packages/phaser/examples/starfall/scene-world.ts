// Starfall world: the storm as one SpriteGPULayer, the comet, collisions, rounds
import * as Phaser from 'phaser';
import { Autopilot, type View } from './autopilot.ts';
import { Fx } from './fx.ts';
import { Human } from './input.ts';
import { memberOf } from './members.ts';
import { Run } from './run.ts';
import { LiveWindow, grazes, hits } from './sparks.ts';
import { FIELD, STORM_MS, buildStorm, type Storm } from './storm.ts';
import { SPARK_COLORS, makeTextures } from './textures.ts';
import { COLOR, COMET_R, EDGE, GRAZE_R, RING_SCALE, type GameCtx, type HudState } from './types.ts';
import { fitCamera, onResize } from '../../shared/game/view.ts';

type State = 'run' | 'dying' | 'clear' | 'over';
const TINTS = SPARK_COLORS.map((c) => parseInt(c.slice(1), 16));

export class World extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private storm!: Storm;
  private layer!: Phaser.GameObjects.SpriteGPULayer;
  private win!: LiveWindow;
  private seen!: Uint8Array;
  private human!: Human;
  private fx!: Fx;
  private comet!: Phaser.GameObjects.Image;
  private ring!: Phaser.GameObjects.Image;
  private turrets: Phaser.GameObjects.Image[] = [];
  private stars: Phaser.GameObjects.TileSprite[] = [];
  private readonly run = new Run();
  private pilot!: Autopilot;
  private readonly at = { x: 0, y: 0 };
  private readonly hud: HudState = { score: 0, shields: 3, t: 0, total: STORM_MS, grazes: 0 };
  private readonly view: View = { x: 0, y: 0, t: 0, dt: 0, sparks: [], win: undefined as unknown as LiveWindow };
  private state: State = 'run';
  private x = FIELD.w / 2;
  private y = FIELD.h * 0.8;
  private lastT = 0;
  /** Where on the storm's clock this round began: 0 for a human, anywhere in the first minute for a card or attract. */
  private startT = 0;
  private endTimer = 0;
  private needReset = false;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const preview = this.ctx.flow.preview;
    makeTextures(this);
    this.buildBackdrop();

    // The storm: every spark is a member of one layer, built once; it is never edited afterwards.
    this.pilot = new Autopilot(preview);
    this.storm = buildStorm(this.ctx.seed);
    const sparks = this.storm.sparks;
    const scale = preview ? 0.8 : 0.45;
    this.layer = this.add.spriteGPULayer('sparks', sparks.length).setDepth(4);
    for (const s of sparks) this.layer.addMember(memberOf(s, scale));
    this.win = new LiveWindow(sparks, this.storm.peakLive + 16);
    this.seen = new Uint8Array(sparks.length);
    this.view.sparks = sparks;
    this.view.win = this.win;

    this.ring = this.add.image(0, 0, 'ring').setDepth(5).setScale(RING_SCALE).setAlpha(0.4).setBlendMode(Phaser.BlendModes.ADD);
    this.comet = this.add.image(0, 0, 'comet').setDepth(6).setScale(preview ? 0.55 : 0.4).setBlendMode(Phaser.BlendModes.ADD);
    this.fx = new Fx(this, preview, this.comet, this.ring);
    this.human = new Human(this);
    this.turrets = Array.from({ length: 8 }, () => this.add.image(0, 0, 'turret').setDepth(3).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));

    const cam = this.cameras.main;
    onResize(this, () => fitCamera(cam, { x: 0, y: 0, width: FIELD.w, height: FIELD.h }, 14));

    const off = this.ctx.flow.on((phase) => {
      if (phase === 'over') this.state = 'over';
      else this.needReset = true;
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.reset();
    this.scene.launch('hud');
  }

  private buildBackdrop(): void {
    const far = this.add.tileSprite(FIELD.w / 2, FIELD.h / 2, 2800, 2400, 'stars-far').setDepth(0);
    const near = this.add.tileSprite(FIELD.w / 2, FIELD.h / 2, 2800, 2400, 'stars-near').setDepth(0.1).setAlpha(0.8);
    this.stars = [far, near];
    const nebula = (x: number, y: number, s: number, color: number, a: number): void => {
      this.add.image(x, y, 'nebula').setScale(s).setTint(color).setAlpha(a).setDepth(0.05);
    };
    nebula(80, 180, 5, COLOR.violet, 0.3);
    nebula(540, 480, 6, COLOR.magenta, 0.2);
    nebula(260, 780, 5, COLOR.ice, 0.14);
    // The playfield: sparks also fly across the world around it, so a dim over that sky (above
    // the sparks) lets them read as distant, and the field's own edge is drawn on top of it.
    const g = this.add.graphics().setDepth(4.5);
    g.fillStyle(COLOR.ink, 0.62);
    g.fillRect(-1500, -1500, 3000 + FIELD.w, 1500);
    g.fillRect(-1500, FIELD.h, 3000 + FIELD.w, 1500);
    g.fillRect(-1500, 0, 1500, FIELD.h);
    g.fillRect(FIELD.w, 0, 1500, FIELD.h);
    this.add.graphics().setDepth(4.6).lineStyle(2, COLOR.ice, 0.35).strokeRect(0, 0, FIELD.w, FIELD.h);
  }

  private reset(): void {
    this.needReset = false;
    this.state = 'run';
    this.endTimer = 0;
    // A card or attract round starts somewhere in the first minute, so it always shows a busy field.
    this.startT = this.ctx.flow.auto ? Math.floor(Math.random() * 60) * 1000 : 0;
    this.lastT = this.startT;
    this.layer.resetTimer(this.startT).setTimerPaused(false);
    this.win.reset();
    this.seen.fill(0);
    this.run.reset();
    if (this.startT > 0) this.run.invuln = 1500;
    this.x = FIELD.w / 2;
    this.y = FIELD.h * 0.8;
    this.comet.setVisible(true).setAlpha(1);
    this.ring.setVisible(true);
    this.fx.reset();
    this.fx.setTrail(true);
    this.human.restart();
    this.pilot.reset();
    this.emitHud(this.startT);
    this.events.emit('banner', '');
  }

  override update(_time: number, delta: number): void {
    if (this.needReset) this.reset();
    const t = this.layer.timeElapsed;
    this.scrollStars(t);
    this.markTurrets(t);
    this.comet.setPosition(this.x, this.y);
    this.ring.setPosition(this.x, this.y);
    if (this.state === 'dying' || this.state === 'clear') {
      this.endTimer -= delta;
      if (this.endTimer <= 0) this.finish();
      return;
    }
    if (this.state !== 'run') return;

    const dtMs = t - this.lastT;
    if (dtMs <= 0) return;
    const t0 = this.lastT;
    this.lastT = t;
    this.run.tick(dtMs);
    const px = this.x;
    const py = this.y;
    const v = this.view;
    v.x = px;
    v.y = py;
    v.t = t;
    v.dt = Math.min(dtMs, 100) / 1000;
    const intent = this.ctx.flow.auto ? this.pilot.think(v) : this.human.read(this.cameras.main.zoom, v.dt);
    this.x = Phaser.Math.Clamp(px + intent.dx, EDGE, FIELD.w - EDGE);
    this.y = Phaser.Math.Clamp(py + intent.dy, EDGE, FIELD.h - EDGE);

    // Substeps of at most ~16 ms, so a slow frame cannot let a spark skip through the comet.
    const steps = Math.min(12, Math.ceil(dtMs / 16));
    for (let k = 1; k <= steps && this.state === 'run'; k++) {
      const f = k / steps;
      this.collide(t0 + dtMs * f, px + (this.x - px) * f, py + (this.y - py) * f);
    }
    if (this.state === 'run' && t >= STORM_MS + 600) this.clear();
    this.comet.setAlpha(this.run.invuln > 0 && Math.sin(t * 0.04) > 0 ? 0.3 : 1);
    this.emitHud(t);
  }

  private collide(t: number, x: number, y: number): void {
    const { sparks } = this.storm;
    this.win.update(t);
    if (hits(sparks, this.win, t, x, y, COMET_R) > 0 && this.run.hit()) {
      this.fx.hit(x, y);
      if (this.run.dead) {
        this.die(x, y);
        return;
      }
    }
    const n = grazes(sparks, this.win, t, x, y, GRAZE_R, COMET_R, this.seen, this.at);
    if (n > 0) {
      this.run.graze(n);
      this.fx.graze(this.at.x, this.at.y);
    }
  }

  private die(x: number, y: number): void {
    this.state = 'dying';
    this.endTimer = 1100;
    this.layer.setTimerPaused(true);
    this.comet.setVisible(false);
    this.ring.setVisible(false);
    this.fx.setTrail(false);
    this.fx.burst(x, y, COLOR.comet, 90);
    this.fx.shake(600, 0.02);
    this.emitHud(this.lastT);
  }

  private clear(): void {
    this.state = 'clear';
    this.run.cleared = true;
    this.endTimer = 2200;
    this.layer.setTimerPaused(true);
    this.fx.burst(this.x, this.y, COLOR.amber, 120);
    this.events.emit('banner', 'STORM CLEARED');
    this.emitHud(this.lastT);
  }

  /** The round is over: tell the flow; a human run goes to the over panel. */
  private finish(): void {
    const cleared = this.run.cleared;
    const score = this.run.score(Math.min(this.lastT, STORM_MS) - this.startT);
    const r = this.ctx.flow.over(score);
    if (this.ctx.flow.phase === 'over') {
      this.events.emit('result', { score, best: r.best, isNew: r.isNew, cleared, grazes: this.run.grazes, seconds: Math.round((this.lastT - this.startT) / 1000) });
    }
  }

  private emitHud(t: number): void {
    const h = this.hud;
    h.score = this.run.score(Math.min(t, STORM_MS) - this.startT);
    h.shields = this.run.shields;
    h.t = t;
    h.grazes = this.run.grazes;
    this.events.emit('hud', h);
  }

  private scrollStars(t: number): void {
    this.stars[0]!.tilePositionY = -t * 0.012;
    this.stars[1]!.tilePositionY = -t * 0.034;
  }

  /** Glowing markers on the turrets that are firing (or about to). */
  private markTurrets(t: number): void {
    let k = 0;
    for (const e of this.storm.emitters) {
      if (t < e.from || t > e.to || k >= this.turrets.length) continue;
      const fade = Math.min(1, (t - e.from) / 400, (e.to - t) / 200);
      this.turrets[k++]!
        .setVisible(true)
        .setPosition(e.x, e.y)
        .setTint(TINTS[e.frame]!)
        .setAlpha(0.85 * fade)
        .setScale(0.55 + 0.08 * Math.sin(t * 0.012))
        .setRotation(t * 0.001);
    }
    for (; k < this.turrets.length; k++) this.turrets[k]!.setVisible(false);
  }
}
