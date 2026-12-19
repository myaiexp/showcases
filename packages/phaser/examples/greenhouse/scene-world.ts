// The world scene: levels, move queue, undo, restart, the wipe between levels
import * as Phaser from 'phaser';
import { onResize, screenOf } from '../../shared/game/view.ts';
import { think } from './autopilot.ts';
import { Board } from './board.ts';
import { NONE, type GameCtx, type Intent } from './game.ts';
import { Human } from './input.ts';
import { LEVELS, totalPoints } from './levels.ts';
import { isSolved, parse, potsHome, root, step, undo, type Dir, type State } from './sokoban.ts';
import { PALETTE, buildTextures } from './textures.ts';

const STEP_MS = 120;
const MAX_QUEUE = 2;

export class World extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private board!: Board;
  private human: Human | null = null;
  private state!: State;
  private level = 0;
  private queue: Dir[] = [];
  private busy = false;
  /** True while a level is cleared and waiting, or a wipe is running: no moves. */
  private locked = false;
  private readonly memo = { nextAt: 0 };
  private wipe: Phaser.Filters.Wipe | null = null;
  private wipeTween: Phaser.Tweens.Tween | null = null;
  private hiding = false;
  private wanted: { level: number; reset: boolean } | null = null;
  private later: Phaser.Time.TimerEvent | null = null;

  constructor(ctx: GameCtx) {
    super('world');
    this.ctx = ctx;
  }

  create(): void {
    const { flow, bus } = this.ctx;
    buildTextures(this);
    this.cameras.main.setBackgroundColor(PALETTE.bg);
    this.board = new Board(this);
    this.human = flow.preview ? null : new Human(this, this.ctx);
    onResize(this, () => this.fit());
    const onLayout = (): void => this.fit();
    const onGoto = (i: number): void => {
      if (!flow.auto) this.go(i, false);
    };
    bus.on('layout', onLayout);
    bus.on('goto', onGoto);
    const off = flow.on((phase) => {
      if (phase === 'over') {
        this.queue.length = 0;
        this.later?.remove();
      } else this.go(0, true);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      bus.off('layout', onLayout);
      bus.off('goto', onGoto);
      off();
    });
    this.resetRound();
    this.loadLevel(0);
    this.reveal();
    this.scene.launch('hud');
  }

  private resetRound(): void {
    this.ctx.status.best.fill(null);
    this.ctx.status.score = 0;
  }

  private loadLevel(level: number): void {
    this.level = level;
    this.state = parse(LEVELS[level]!.map);
    this.queue.length = 0;
    this.busy = false;
    this.locked = false;
    this.memo.nextAt = this.time.now + 900;
    this.board.load(this.state);
    this.fit();
  }

  /** Centres the level in the space the HUD leaves, as large as fits (tiles at most 76px). */
  private fit(): void {
    const s = screenOf(this);
    const { top, bottom } = this.ctx.insets;
    const r = this.board.rect;
    const availH = Math.max(80, s.height - top - bottom);
    const pad = 14;
    const z = Math.min(s.width / (r.width + pad * 2), availH / (r.height + pad * 2), 2.4);
    const cam = this.cameras.main;
    cam.setZoom(z * s.res);
    cam.centerOn(r.width / 2, r.height / 2 - (top + availH / 2 - s.height / 2) / z);
  }

  /** Moves to `level` through the wipe. `reset` also clears the round's results. */
  private go(level: number, reset: boolean): void {
    this.later?.remove();
    this.wanted = { level, reset };
    if (this.hiding) return;
    this.locked = true;
    this.hiding = true;
    this.queue.length = 0;
    this.wipeTween?.stop();
    if (!this.wipe) {
      this.wipe = this.cameras.main.filters.external.addWipe(0.2, 0, 0, 1, 'gh-curtain');
      this.wipe.progress = 1;
    }
    const wipe = this.wipe;
    this.wipeTween = this.tweens.add({
      targets: wipe,
      progress: 0,
      duration: 320 * Math.max(0.3, wipe.progress),
      ease: 'Sine.easeIn',
      onComplete: () => {
        const w = this.wanted!;
        this.hiding = false;
        if (w.reset) this.resetRound();
        this.loadLevel(w.level);
        this.reveal();
      },
    });
  }

  /** Wipes the curtain away to show the level just loaded. */
  private reveal(): void {
    const cam = this.cameras.main;
    const wipe = (this.wipe ??= cam.filters.external.addWipe(0.2, 0, 0, 1, 'gh-curtain'));
    wipe.progress = 0;
    this.locked = true;
    this.wipeTween = this.tweens.add({
      targets: wipe,
      progress: 1,
      duration: 480,
      ease: 'Sine.easeOut',
      onComplete: () => {
        cam.filters.external.remove(wipe);
        this.wipe = null;
        this.locked = false;
      },
    });
  }

  private nextUnsolved(): number | null {
    const best = this.ctx.status.best;
    for (let k = 1; k <= LEVELS.length; k++) {
      const i = (this.level + k) % LEVELS.length;
      if (best[i] == null) return i;
    }
    return null;
  }

  private cleared(): void {
    const { status, bus, flow } = this.ctx;
    this.locked = true;
    const prev = status.best[this.level];
    status.best[this.level] = prev == null ? this.state.moves : Math.min(prev, this.state.moves);
    status.score = totalPoints(status.best);
    bus.emit('cleared', this.level, this.state.moves);
    this.board.celebrate();
    this.later = this.time.delayedCall(1300, () => {
      const next = this.nextUnsolved();
      if (next == null) status.isNew = flow.over(status.score).isNew;
      else this.go(next, false);
    });
  }

  private apply(intent: Intent): void {
    if (intent.restart) {
      this.board.stop();
      this.state = root(this.state);
      this.queue.length = 0;
      this.busy = false;
      this.board.place(this.state);
    } else if (intent.undo) {
      this.board.stop();
      this.busy = false;
      this.queue.length = 0;
      const cur = this.state;
      const prev = undo(cur);
      this.board.place(cur);
      if (!prev) return;
      this.state = prev;
      this.busy = true;
      const p = cur.push ? { i: cur.push.pot, cell: cur.push.from } : null;
      this.board.glide(prev, p, null, STEP_MS, () => (this.busy = false));
    }
    if (intent.move && this.queue.length < MAX_QUEUE) this.queue.push(intent.move);
  }

  private advance(): void {
    const dir = this.queue.shift()!;
    const next = step(this.state, dir);
    if (!next) return this.board.bump(dir);
    this.state = next;
    this.busy = true;
    const p = next.push ? { i: next.push.pot, cell: next.push.to } : null;
    this.board.glide(next, p, dir, STEP_MS, () => {
      this.busy = false;
      if (isSolved(this.state)) this.cleared();
    });
  }

  override update(time: number): void {
    const { flow, status } = this.ctx;
    this.board.follow();
    status.level = this.level;
    status.name = LEVELS[this.level]!.name;
    status.moves = this.state.moves;
    status.par = LEVELS[this.level]!.par;
    status.home = potsHome(this.state);
    status.pots = this.state.pots.length;
    if (this.locked || flow.phase === 'over') return;
    const intent = flow.auto
      ? think({ level: this.level, moves: this.state.moves, busy: this.busy || this.queue.length > 0, time, memo: this.memo })
      : (this.human?.read(time) ?? NONE);
    if (intent !== NONE) this.apply(intent);
    if (!this.busy && this.queue.length) this.advance();
  }
}
