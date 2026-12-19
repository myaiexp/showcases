// The world scene: levels, the level clock, capture and escape, the autopilot or the human at the controls
import * as Phaser from 'phaser';
import { onResize, screenOf } from '../../shared/game/view.ts';
import { NONE, think, type Intent } from './autopilot.ts';
import type { GameCtx } from './game.ts';
import { isSolid, type Cell } from './grid.ts';
import { Human } from './input.ts';
import { clearScore, LEVELS, LIVES, laserHits, watchersAt } from './levels.ts';
import { Gallery } from './gallery.ts';
import { PALETTE, TILE, buildTextures } from './textures.ts';
import { Thief, STEP_MS } from './thief.ts';
import { sees } from './vision.ts';
import { Watchers } from './watchers.ts';

type Mode = 'run' | 'caught' | 'clear' | 'frozen';

/** A quiet moment at the start of every try, before anyone can see the thief. */
const GRACE_MS = 500;
/** One autopilot try in this many is a reckless one that trusts a thinner margin. */
const RECKLESS = 0.22;

export class World extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private gallery!: Gallery;
  private watchers!: Watchers;
  private thief!: Thief;
  private human: Human | null = null;
  private level = 0;
  private lt = 0;
  private mode: Mode = 'run';
  private taken: boolean[] = [];
  private alert = -1;
  private reckless = false;
  private readonly memo = { nextAt: 0 };
  private later: Phaser.Time.TimerEvent | null = null;
  private blur: Phaser.Filters.Blur | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const { flow, bus } = this.ctx;
    buildTextures(this);
    this.cameras.main.setBackgroundColor(PALETTE.bg);
    this.lights.enable().setAmbientColor(PALETTE.ambient);
    this.gallery = new Gallery(this, flow.preview);
    this.watchers = new Watchers(this, flow.preview);
    this.thief = new Thief(this, (c) => this.arrive(c));
    this.human = flow.preview ? null : new Human(this, this.ctx);
    onResize(this, () => this.fit());
    const onLayout = (): void => this.fit();
    bus.on('layout', onLayout);
    const off = flow.on((phase) => this.phase(phase));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      bus.off('layout', onLayout);
      off();
      this.later?.remove();
    });
    this.startRound();
    this.applyBlur(flow.phase !== 'play');
    this.scene.launch('hud');
  }

  private phase(phase: 'attract' | 'play' | 'over'): void {
    this.later?.remove();
    if (phase === 'over') {
      this.mode = 'frozen';
      this.cameras.main.resetFX();
    } else {
      this.human?.clear();
      this.startRound();
    }
    this.applyBlur(phase !== 'play');
  }

  /** The full view blurs the world behind the title and over panels (a card stays sharp and cheap). */
  private applyBlur(on: boolean): void {
    if (this.ctx.flow.preview) return;
    const list = this.cameras.main.filters.external;
    if (on && !this.blur) this.blur = list.addBlur(0, 3, 3, 1, 0xffffff, 3);
    else if (!on && this.blur) {
      list.remove(this.blur);
      this.blur = null;
    }
  }

  private startRound(): void {
    const s = this.ctx.status;
    Object.assign(s, { score: 0, cleared: 0, lives: LIVES, escaped: false, isNew: false });
    this.loadLevel(0);
  }

  private loadLevel(i: number): void {
    const lv = LEVELS[i]!;
    const s = this.ctx.status;
    this.later?.remove();
    this.human?.clear();
    this.level = i;
    this.lt = 0;
    this.mode = 'run';
    this.alert = -1;
    this.taken = lv.artworks.map(() => false);
    this.reckless = this.ctx.flow.auto && Math.random() < RECKLESS;
    this.memo.nextAt = 0;
    this.gallery.load(lv);
    this.watchers.load(lv);
    this.thief.place(lv.start);
    Object.assign(s, { level: i, name: lv.name, taken: 0, total: lv.artworks.length, time: 0 });
    this.fit();
    const cam = this.cameras.main;
    cam.resetFX();
    cam.fadeIn(380, 13, 12, 24);
  }

  /** Centres the gallery in the space the HUD leaves, as large as fits. */
  private fit(): void {
    if (!this.gallery) return;
    const s = screenOf(this);
    const { top, bottom } = this.ctx.insets;
    const r = this.gallery.rect;
    const availH = Math.max(80, s.height - top - bottom);
    const pad = this.ctx.flow.preview ? 4 : 10;
    const z = Math.min(s.width / (r.width + pad * 2), availH / (r.height + pad * 2), 2.6);
    const cam = this.cameras.main;
    cam.setZoom(z * s.res);
    cam.centerOn(r.width / 2, r.height / 2 - (top + availH / 2 - s.height / 2) / z);
  }

  private cellAt = (x: number, y: number): Cell | null => {
    const p = this.cameras.main.getWorldPoint(x, y);
    const c = { x: Math.floor(p.x / TILE), y: Math.floor(p.y / TILE) };
    return isSolid(LEVELS[this.level]!.grid, c.x, c.y) ? null : c;
  };

  private arrive(c: Cell): void {
    if (this.mode !== 'run') return;
    const lv = LEVELS[this.level]!;
    const i = lv.artworks.findIndex((a, k) => a.x === c.x && a.y === c.y && !this.taken[k]);
    if (i >= 0) {
      this.taken[i] = true;
      this.gallery.take(i);
      this.ctx.status.taken = this.taken.filter(Boolean).length;
      if (this.taken.every(Boolean)) this.gallery.openExit(true);
    }
    if (c.x === lv.exit.x && c.y === lv.exit.y && this.taken.every(Boolean)) this.escape();
  }

  private escape(): void {
    const { status, bus } = this.ctx;
    this.mode = 'clear';
    this.thief.halt();
    const points = clearScore(this.lt);
    status.score += points;
    status.cleared++;
    bus.emit('cleared', points, this.lt);
    this.tweens.add({ targets: this.thief.sprite, scale: 0.15, alpha: 0, rotation: this.thief.sprite.rotation + 2, duration: 520, ease: 'Cubic.easeIn' });
    this.later = this.time.delayedCall(800, () => {
      this.cameras.main.fadeOut(340, 13, 12, 24);
      this.later = this.time.delayedCall(360, () => {
        if (this.level + 1 < LEVELS.length) this.loadLevel(this.level + 1);
        else this.finish(true);
      });
    });
  }

  private caught(by: number): void {
    const { status, bus } = this.ctx;
    this.mode = 'caught';
    this.alert = by;
    this.thief.halt();
    status.lives--;
    bus.emit('seen');
    const cam = this.cameras.main;
    cam.shake(220, 0.008);
    cam.fadeOut(650, 90, 8, 24);
    this.later = this.time.delayedCall(1300, () => {
      if (status.lives > 0) this.loadLevel(this.level);
      else this.finish(false);
    });
  }

  private finish(escaped: boolean): void {
    const { status, flow } = this.ctx;
    status.escaped = escaped;
    this.mode = 'frozen';
    const r = flow.over(status.score);
    if (flow.phase === 'over') status.isNew = r.isNew;
  }

  private apply(intent: Intent): void {
    const g = LEVELS[this.level]!.grid;
    if (intent.step !== null) this.thief.nudge(g, intent.step);
    else if (intent.to) this.thief.goTo(g, intent.to);
  }

  override update(_time: number, delta: number): void {
    const { flow, status } = this.ctx;
    const lv = LEVELS[this.level]!;
    if (this.mode === 'run') this.lt += Math.min(delta, 50);
    status.time = this.lt;
    const ws = watchersAt(lv, this.lt);
    this.watchers.update(ws, this.alert);
    this.gallery.update(this.lt);
    this.thief.follow();
    if (this.mode !== 'run') return;
    const intent = flow.auto
      ? this.thief.busy
        ? NONE
        : think({ level: lv, t: this.lt, cell: this.thief.cell, taken: this.taken, stepMs: STEP_MS, reckless: this.reckless, memo: this.memo })
      : (this.human?.read(this.cellAt) ?? NONE);
    if (intent !== NONE) this.apply(intent);
    this.thief.update();
    if (this.mode !== 'run' || this.lt < GRACE_MS) return;
    const p = this.thief.pos;
    const by = ws.findIndex((w) => sees(w, p, lv.walls));
    if (by >= 0 || laserHits(lv, Math.floor(p.x), Math.floor(p.y), this.lt)) this.caught(by);
  }
}
