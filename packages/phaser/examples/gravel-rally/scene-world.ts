// Gravel Rally world: fixed-step drive, laps, ghost, marks, chase camera
import * as Phaser from 'phaser';
import { onResize } from '../../shared/game/view.ts';
import { newPilot, think, type Pilot } from './autopilot.ts';
import { bounce, newCar, speedOf, step, type Car } from './car.ts';
import { Chase } from './chase.ts';
import type { GameCtx } from './ctx.ts';
import { Forest } from './forest.ts';
import { Marks } from './fx.ts';
import { createRecorder, type GhostLap, type Pose } from './ghost.ts';
import { HumanInput } from './input.ts';
import { clock, ghostPose, lapTime, LAPS, newRace, scoreOf, signed, update, type Race, type RaceEvent } from './laps.ts';
import { paintTrack } from './paint.ts';
import { Rig } from './rig.ts';
import { TREE_FRAMES, makeTextures } from './textures.ts';
import { blank, confine, makeTrack, nearest, pointAt, surfaceOf, type Track } from './track.ts';
import { FOREST_PAD, treeSpots, worldRect } from './trees.ts';

const STEP = 1 / 120;
/** The car starts this far behind the line and flies across it. */
const ROLL_IN = 70;

export class World extends Phaser.Scene {
  private ctx: GameCtx;
  private track!: Track;
  private car: Car = newCar(0, 0, 0);
  private near = blank();
  private race!: Race;
  private pilot!: Pilot;
  private human!: HumanInput;
  private chase!: Chase;
  private rig!: Rig;
  private marks!: Marks;
  private forest!: Forest;
  private pose: Pose = { x: 0, y: 0, a: 0 };
  private recorder = createRecorder();
  /** The best lap of the player's earlier races this visit: the ghost they race next. */
  private keep: GhostLap | null = null;
  private rounds = 0;
  private acc = 0;
  private endTimer: Phaser.Time.TimerEvent | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const preview = this.ctx.stage.preview;
    makeTextures(this);
    this.track = makeTrack(this.ctx.seed);
    const rect = worldRect(this.track);
    const scale = preview ? 0.5 : 1;
    this.cameras.main.setBackgroundColor('#222c1c');
    const floor = this.add
      .tileSprite(rect.x - FOREST_PAD - 400, rect.y - FOREST_PAD - 400, rect.width + (FOREST_PAD + 400) * 2, rect.height + (FOREST_PAD + 400) * 2, 'gr-floor')
      .setOrigin(0, 0)
      .setDepth(0);
    const road = paintTrack(this, this.track, scale).setDepth(1);
    this.marks = new Marks(this, rect, scale * 0.5, preview ? 36 : 90);
    this.rig = new Rig(this);
    this.forest = new Forest(this, treeSpots(this.track, this.ctx.seed, TREE_FRAMES));
    this.chase = new Chase(this, this.track, preview);
    this.chase.hideFromMini([floor, road, ...this.marks.objects(), ...this.rig.objects(), ...this.forest.objects()]);
    this.human = new HumanInput(this);
    onResize(this, (s) => {
      this.ctx.hud.mini = this.chase.layout(s);
    });
    const off = this.ctx.flow.on((p) => {
      if (p === 'play') this.reset(true);
      else if (p === 'attract') this.reset(false);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.reset(false);
    this.scene.launch('hud');
  }

  /** A new round from the line: the car, the clock and the autopilot's slips start over. */
  private reset(human: boolean): void {
    // A stale end-of-round timer must not finish the new round.
    this.endTimer?.remove(false);
    this.endTimer = null;
    this.rounds++;
    const p = pointAt(this.track, this.track.length - ROLL_IN);
    this.car = newCar(p.x, p.y, p.a);
    this.pilot = newPilot(this.ctx.seed * 3 + this.rounds);
    this.race = newRace(this.track, this.track.length - ROLL_IN, human ? this.keep : null, this.recorder);
    this.marks.clear();
    this.acc = 0;
    nearest(this.track, this.car.x, this.car.y, this.near);
    this.chase.snap(this.car);
    if (human) this.human.rearm();
    const h = this.ctx.hud;
    Object.assign(h, { lap: 0, lapTime: 0, bestLap: this.race.ghost?.time ?? null, split: null, toast: null, started: false, times: [], total: null, result: null, racing: human });
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 100) / 1000;
    this.acc += dt;
    for (let n = 0; this.acc >= STEP && n < 12; n++) {
      this.acc -= STEP;
      this.tick(STEP);
    }
    this.acc = Math.min(this.acc, STEP);
    this.chase.follow(this.car, dt);
    const c = this.chase.centre();
    this.forest.show(c.x, c.y, this.chase.reach());
    this.rig.place(this.car);
    const ghost = ghostPose(this.race, this.pose) ? this.pose : null;
    this.rig.placeGhost(ghost);
    this.rig.placeGate(this.track.gates[this.race.next]!);
    this.chase.dots(this.car, ghost);
    this.marks.tick(delta);
    this.publish();
  }

  private tick(dt: number): void {
    const t = this.track;
    const flow = this.ctx.flow;
    const intent = flow.auto ? think({ track: t, car: this.car, near: this.near }, this.pilot, dt) : this.human.read();
    const surface = surfaceOf(t, this.near);
    step(this.car, intent, surface, dt);
    nearest(t, this.car.x, this.car.y, this.near);
    const wall = confine(this.near, this.car);
    if (wall && bounce(this.car, wall.nx, wall.ny) > 140) this.cameras.main.shake(140, 0.004);
    this.marks.lay(this.car, surface, dt);
    for (const e of update(this.race, dt, this.near.s, this.car.x, this.car.y, this.car.a)) this.onEvent(e);
  }

  private onEvent(e: RaceEvent): void {
    const h = this.ctx.hud;
    const now = this.game.loop.now;
    if (e.kind === 'start') {
      h.started = true;
      h.lap = 1;
      h.toast = { text: 'Go', at: now };
    } else if (e.kind === 'gate') {
      h.split = { text: e.delta === null ? clock(e.time) : signed(e.delta), ahead: e.delta === null ? null : e.delta < 0, at: now };
    } else if (e.kind === 'lap') {
      h.times = this.race.times.slice();
      h.bestLap = this.race.ghost?.time ?? null;
      h.split = { text: e.delta === null ? clock(e.time) : signed(e.delta), ahead: e.delta === null ? null : e.delta < 0, at: now };
      if (e.lap < LAPS) {
        h.lap = e.lap + 1;
        h.toast = { text: e.lap + 1 === LAPS ? 'Final lap' : `Lap ${e.lap + 1}`, at: now };
      }
    } else {
      this.finish(e.total);
    }
  }

  private finish(total: number): void {
    const flow = this.ctx.flow;
    const h = this.ctx.hud;
    h.total = total;
    h.times = this.race.times.slice();
    const score = scoreOf(total * 1000);
    if (flow.phase === 'play') this.keep = this.race.ghost;
    // The card and the autopilot start the next round; a human's finish shows the over panel.
    this.endTimer = this.time.delayedCall(flow.phase === 'play' ? 700 : 1500, () => {
      this.endTimer = null;
      const result = flow.over(score);
      if (flow.phase === 'over') h.result = result;
    });
  }

  private publish(): void {
    const h = this.ctx.hud;
    const c = this.car;
    h.lapTime = lapTime(this.race);
    if (this.race.finished) h.lapTime = this.race.times[this.race.times.length - 1] ?? 0;
    h.speed = speedOf(c);
    h.pace = Math.min(1, h.speed / 440);
  }
}
