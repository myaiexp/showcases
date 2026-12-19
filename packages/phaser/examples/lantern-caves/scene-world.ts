// The world scene: caves, the lantern and its oil, crystals, bats and the lift, with the autopilot or a human at the controls
import * as Phaser from 'phaser';
import { fitCamera, onResize, screenOf } from '../../shared/game/view.ts';
import { newMemo, think, type PilotView } from './autopilot.ts';
import { Bats } from './bats.ts';
import { COLS, CRYSTALS, ROWS, generate } from './cave.ts';
import { CaveMap } from './cavemap.ts';
import { Fx } from './fx.ts';
import type { GameCtx } from './game.ts';
import { Human } from './input.ts';
import { Items, type Crystal } from './items.ts';
import { Miner } from './miner.ts';
import { Minimap } from './minimap.ts';
import {
  BAT_HIT,
  CARD_SEEDS,
  CRYSTAL_POINTS,
  LAMP_RATE,
  NONE,
  OIL_MAX,
  TILE,
  batCount,
  caveSeed,
  drainRate,
  lanternRadius,
  liftPoints,
} from './rules.ts';
import { PALETTE, buildTextures } from './textures.ts';

type Mode = 'run' | 'dead' | 'clear' | 'frozen';

export class World extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private map!: CaveMap;
  private miner!: Miner;
  private items!: Items;
  private bats!: Bats;
  private fx!: Fx;
  private mini!: Minimap;
  private human: Human | null = null;
  private view!: PilotView;
  private mode: Mode = 'run';
  private oil = OIL_MAX;
  private caveNo = 0;
  private base = 1;
  private round = 0;
  private got = 0;
  private pourAt = 0;
  private warnAt = 0;
  private later: Phaser.Time.TimerEvent | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const { flow } = this.ctx;
    buildTextures(this);
    this.cameras.main.setBackgroundColor(PALETTE.bg);
    this.lights.enable().setAmbientColor(PALETTE.ambient);
    this.fx = new Fx(this);
    this.map = new CaveMap(this);
    this.items = new Items(this);
    this.miner = new Miner(this, this.fx);
    this.bats = new Bats(this);
    this.mini = new Minimap(this);
    this.map.collide(this.miner.sprite, ...this.bats.sprites);
    this.human = flow.preview ? null : new Human(this, this.ctx.pad);
    this.view = {
      cave: undefined as never,
      x: 0,
      feet: 0,
      vy: 0,
      grounded: true,
      oil: OIL_MAX,
      got: Array.from({ length: CRYSTALS }, () => false),
      stock: [0, 0, 0, 0, 0, 0],
      open: false,
      dt: 0,
      memo: newMemo(),
    };
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.drip() });
    onResize(this, () => this.fit());
    const off = flow.on((phase) => this.phase(phase));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      this.later?.remove();
    });
    this.startRound();
    this.scene.launch('hud');
  }

  private phase(phase: 'attract' | 'play' | 'over'): void {
    this.later?.remove();
    this.later = null;
    if (phase === 'over') {
      this.mode = 'frozen';
      this.cameras.main.resetFX();
    } else {
      this.human?.clear();
      this.startRound();
    }
  }

  private startRound(): void {
    const s = this.ctx.status;
    this.round++;
    this.base = Math.floor(Math.random() * 0x7fffffff);
    this.oil = OIL_MAX;
    this.caveNo = 0;
    Object.assign(s, { score: 0, ending: '', isNew: false, total: CRYSTALS });
    this.loadCave(0);
  }

  private seedOf(i: number): number {
    return this.ctx.flow.auto ? CARD_SEEDS[(this.round + i) % CARD_SEEDS.length]! : caveSeed(this.base, i);
  }

  private loadCave(i: number): void {
    const s = this.ctx.status;
    const n = batCount(i);
    const cave = generate(this.seedOf(i), COLS, ROWS, n);
    this.view.cave = cave;
    this.map.build(cave);
    this.items.load(cave);
    this.bats.load(cave, i, n);
    this.fx.load(cave);
    this.mini.reset(cave);
    this.miner.place(cave.start);
    this.got = 0;
    this.view.got.fill(false);
    this.view.memo = newMemo();
    this.mode = 'run';
    Object.assign(s, { cave: i, crystals: 0, oil: this.oil / OIL_MAX });
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.map.width, this.map.height);
    this.fit();
    cam.startFollow(this.miner.sprite, true, 0.2, 0.2);
    cam.centerOn(this.miner.x, this.miner.sprite.y);
    cam.resetFX();
    cam.fadeIn(380, 5, 6, 11);
  }

  /** About sixteen by ten tiles around the miner, more cave on the long axis; the minimap goes in the corner. */
  private fit(): void {
    if (!this.miner || !this.map.layer) return;
    const s = screenOf(this);
    const cam = this.cameras.main;
    const around = { x: this.miner.x - 8 * TILE, y: this.miner.sprite.y - 5 * TILE, width: 16 * TILE, height: 10 * TILE };
    const zoom = fitCamera(cam, around, 0);
    const cap = (44 / TILE) * s.res;
    if (zoom > cap) cam.setZoom(cap);
    cam.setDeadzone((cam.width / cam.zoom) * 0.2, (cam.height / cam.zoom) * 0.26);
    cam.centerOn(this.miner.x, this.miner.sprite.y);
    this.mini.layout(s, this.ctx.flow.preview ? 6 : 8, Math.min(this.ctx.flow.preview ? 104 : 170, Math.max(78, s.width * 0.26)));
  }

  private drip(): void {
    if (this.mode === 'frozen' || !this.miner) return;
    this.fx.drip(this.miner.x, this.miner.sprite.y, lanternRadius(this.oil) * 0.9);
  }

  private feed(dt: number): PilotView {
    const v = this.view;
    const m = this.miner;
    v.x = m.x;
    v.feet = m.feet;
    v.vy = m.vy;
    v.grounded = m.grounded;
    v.oil = this.oil;
    v.open = this.got >= CRYSTALS;
    v.dt = dt;
    this.items.crystals.forEach((k, i) => (v.got[i] = k.got));
    this.items.lamps.forEach((l, i) => (v.stock[i] = l.stock));
    return v;
  }

  private collect(k: Crystal): void {
    const { status, bus } = this.ctx;
    this.got++;
    status.crystals = this.got;
    status.score += CRYSTAL_POINTS;
    this.fx.burst(k.x, k.y, 14, k.tint);
    if (this.got >= CRYSTALS) {
      this.items.setOpen(true);
      bus.emit('toast', 'LIFT OPEN', 'Ride it down to the next cave', PALETTE.lift);
    }
  }

  private die(why: string): void {
    this.mode = 'dead';
    this.ctx.status.ending = why;
    this.miner.snuff();
    this.cameras.main.fadeOut(900, 5, 6, 11);
    this.later = this.time.delayedCall(1000, () => this.finish());
  }

  private finish(): void {
    const { status, flow } = this.ctx;
    this.mode = 'frozen';
    // Decided before over(): its listeners lay the over panel out at once.
    status.isNew = flow.phase === 'play' && (flow.best == null || status.score > flow.best);
    flow.over(status.score);
  }

  private clear(): void {
    const { status, bus } = this.ctx;
    this.mode = 'clear';
    const points = liftPoints(this.oil, this.caveNo);
    status.score += points;
    bus.emit('toast', `CAVE ${this.caveNo + 1} CLEARED`, `+${points.toLocaleString('en')}`, PALETTE.amber);
    this.cameras.main.fadeOut(480, 5, 6, 11);
    this.later = this.time.delayedCall(560, () => {
      this.caveNo++;
      this.oil = OIL_MAX;
      this.loadCave(this.caveNo);
    });
  }

  override update(time: number, delta: number): void {
    const { flow, status, bus } = this.ctx;
    const dt = Math.min(delta, 50) / 1000;
    const m = this.miner;
    const run = this.mode === 'run';
    const y = m.sprite.y;
    let intent = NONE;
    if (run) intent = flow.auto ? think(this.feed(dt)) : (this.human?.read(m.x, y) ?? NONE);
    m.update(intent, dt, time, this.oil);
    if (run) {
      this.oil -= drainRate(this.caveNo) * dt;
      const lamp = this.items.lampAt(m.x, y);
      if (lamp && this.oil < OIL_MAX) {
        const pour = Math.min(LAMP_RATE * dt, lamp.stock, OIL_MAX - this.oil);
        this.oil += pour;
        lamp.stock -= pour;
        if (time - this.pourAt > 110) {
          this.pourAt = time;
          this.fx.burst(lamp.x, lamp.y - 6, 1, PALETTE.oil);
        }
      }
      const k = this.items.take(m.x, y);
      if (k) this.collect(k);
      const l = this.items.liftCell;
      if (Math.abs(m.x - l.x) < 13 && Math.abs(m.feet - (l.y + TILE / 2)) < 16) {
        if (this.got >= CRYSTALS) this.clear();
        else if (!flow.auto && time - this.warnAt > 2400) {
          this.warnAt = time;
          bus.emit('toast', 'THE LIFT IS LOCKED', `${CRYSTALS - this.got} crystals to go`, PALETTE.crystals[0]!);
        }
      }
    }
    const radius = lanternRadius(Math.max(0, this.oil));
    const bat = this.bats.update(m.x, y, radius, time, dt, run && !m.invulnerable);
    if (bat) {
      this.oil -= BAT_HIT;
      m.hurt(time, bat.sprite.x);
      this.cameras.main.shake(110, 0.004);
      this.fx.burst(m.x, y, 8, PALETTE.red);
    }
    this.items.update(m.x, y, radius, time);
    this.mini.update(m.x, y, this.items);
    status.oil = Math.min(1, Math.max(0, this.oil / OIL_MAX));
    if (this.mode === 'run') {
      if (this.oil <= 0) this.die('The lantern went out');
      else if (y > (ROWS - 1) * TILE + 6) this.die('Lost in a pit');
    }
  }
}
