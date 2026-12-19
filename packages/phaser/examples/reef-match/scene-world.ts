// The world scene: the rock pool, its tiles and effects; it animates the model's turns and decides no rules
import * as Phaser from 'phaser';
import { onResize } from '../../shared/game/view.ts';
import { type Host, playTurn, swing, sync } from './anim.ts';
import { think } from './autopilot.ts';
import { type Board, H, W, newBoard } from './board.ts';
import { BOARD, type GameCtx, layoutOf, placeCamera } from './consts.ts';
import { Fx, drawSurround } from './fx.ts';
import { Human } from './input.ts';
import { type Level, type Progress, applyTurn, levelFor, startProgress, status, winBonus } from './levels.ts';
import { type Bag, type Rng, makeBag, makeRng } from './rng.ts';
import { bakeTextures } from './textures.ts';
import { type Tile, TilePool, cellX, cellY } from './tiles.ts';
import { playSwap } from './turn.ts';

export class World extends Phaser.Scene {
  private g: GameCtx;
  private board!: Board;
  private bag!: Bag;
  private rng!: Rng;
  private aiRng!: Rng;
  private level!: Level;
  private progress!: Progress;
  private pool!: TilePool;
  private fx!: Fx;
  private human!: Human;
  private host!: Host;
  private grid: (Tile | null)[] = [];
  private sandImgs: Phaser.GameObjects.Image[] = [];
  private cursor!: Phaser.GameObjects.Image;
  private busy = false;
  private readyAt = 0;
  private autoAt = 0;
  private now = 0;
  private playAt = 0;
  private round = 0;
  private salt = 0;
  private pendingEnd: { at: number; fn: () => void } | null = null;
  private unsub: (() => void)[] = [];

  constructor(g: GameCtx) {
    super('world');
    this.g = g;
  }

  create(): void {
    bakeTextures(this);
    this.cameras.main.setBackgroundColor(0x0b3040);
    drawSurround(this);
    for (let i = 0; i < W * H; i++) {
      this.add.image(cellX(i), cellY(i), 'reef-cell').setDepth(2);
      this.sandImgs.push(this.add.image(cellX(i), cellY(i), 'reef-sand').setDepth(2).setVisible(false));
    }
    this.fx = new Fx(this, this.g.flow.preview);
    this.pool = new TilePool(this);
    this.grid = Array.from({ length: W * H }, () => null);
    this.cursor = this.add.image(0, 0, 'reef-cursor').setDepth(7).setVisible(false);
    this.host = {
      scene: this, grid: this.grid, pool: this.pool, fx: this.fx, board: () => this.board, live: new Set(),
      breakSand: (i) => this.breakSand(i), preview: this.g.flow.preview,
    };
    const res = (): number => 1 / (this.scale.zoom || 1);
    this.human = new Human(this, () => !this.g.flow.auto && !this.busy && this.game.getTime() - this.playAt > 120, res);
    onResize(this, (s) => placeCamera(this.cameras.main, layoutOf(s, this.g.flow.preview).board, s));
    this.unsub.push(
      this.g.flow.on((phase) => {
        if (phase === 'play') this.playAt = this.game.getTime();
        if (phase !== 'over') this.startRound();
      }),
    );
    const stop = (): void => this.cleanup();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    this.events.once(Phaser.Scenes.Events.DESTROY, stop);
    this.startRound();
    this.scene.launch('hud');
  }

  private cleanup(): void {
    for (const f of this.unsub.splice(0)) f();
    this.cancel();
  }

  /** Stops whatever is animating, so a new round starts clean. */
  private cancel(): void {
    this.tweens.killAll();
    for (const tl of this.host.live) tl.systems && tl.destroy();
    this.host.live.clear();
    this.pendingEnd = null;
    this.busy = false;
    this.human?.reset();
    this.fx?.clearPops();
  }

  private startRound(): void {
    this.cancel();
    this.round++;
    // Card and attract replay the same boards; a human run is seeded afresh.
    this.salt = this.g.flow.auto ? this.round * 7919 : Math.floor(Math.random() * 0x7fffffff);
    this.startLevel(1, 0);
  }

  private startLevel(n: number, score: number): void {
    this.cancel();
    this.level = levelFor(n);
    const seed = this.level.seed + this.salt;
    this.rng = makeRng(seed);
    this.aiRng = makeRng(seed ^ 0x5bd1e995);
    this.board = newBoard(this.rng, this.level.sand);
    this.bag = makeBag(this.rng, 6);
    this.progress = startProgress(this.level, score);
    this.sandImgs.forEach((img, i) => {
      this.tweens.killTweensOf(img);
      img.setVisible(this.level.sand.includes(i)).setScale(1).setAlpha(1);
    });
    this.pool.putAll(this);
    this.grid.fill(null);
    sync(this.host);
    this.grid.forEach((t, i) => {
      if (!t) return;
      const y = cellY(i);
      t.box.setAlpha(0).y = y - 260;
      this.tweens.add({ targets: t.box, y, alpha: 1, duration: 420, delay: (i % W) * 35 + Math.floor(i / W) * 25, ease: 'Bounce.easeOut' });
    });
    this.readyAt = this.now + 900;
    this.autoAt = this.now + 1100;
    this.g.hud.result = null;
    this.emitState();
    if (!this.g.flow.preview) this.g.bus.emit('banner', `Level ${n}: ${this.level.name}`);
  }

  private emitState(movesOnly = false): void {
    this.g.hud.level = this.level;
    this.g.hud.progress = movesOnly ? { ...this.g.hud.progress, movesLeft: this.progress.movesLeft } : this.progress;
    this.g.bus.emit('state');
  }

  private breakSand(i: number): void {
    const img = this.sandImgs[i]!;
    this.fx.explode(cellX(i), cellY(i), 0xe8c98f, 8);
    this.tweens.add({ targets: img, scale: 1.3, alpha: 0, duration: 320, ease: 'Quad.easeOut', onComplete: () => img.setVisible(false) });
  }

  private attempt(a: number, c: number): void {
    this.busy = true;
    const turn = playSwap(this.board, a, c, this.bag, this.rng);
    if (!turn) {
      swing(this.host, a, c, () => (this.busy = false));
      return;
    }
    this.progress = applyTurn(this.progress, turn);
    this.emitState(true);
    playTurn(this.host, turn, () => this.afterTurn());
  }

  private afterTurn(): void {
    this.busy = false;
    this.autoAt = this.now + (this.g.flow.preview ? 420 : 650);
    this.emitState();
    const st = status(this.level, this.progress);
    if (st === 'won') {
      const bonus = winBonus(this.progress);
      this.progress = { ...this.progress, score: this.progress.score + bonus };
      this.emitState();
      this.g.bus.emit('banner', bonus ? `Level ${this.level.n} clear! +${bonus}` : `Level ${this.level.n} clear!`);
      this.fx.pop(BOARD / 2, BOARD / 2, 'Clear!', 0xffe27a, 56);
      this.pendingEnd = { at: this.now + 1700, fn: () => this.startLevel(this.level.n + 1, this.progress.score) };
    } else if (st === 'lost') {
      this.g.bus.emit('banner', 'Out of moves');
      this.pendingEnd = { at: this.now + 1500, fn: () => this.endRun() };
    }
  }

  private endRun(): void {
    const r = this.g.flow.over(this.progress.score);
    if (this.g.flow.phase !== 'over') return;
    this.g.hud.result = { score: this.progress.score, level: this.level.n, best: r.best, isNew: r.isNew };
    this.g.bus.emit('over');
  }

  override update(time: number): void {
    this.now = time;
    this.fx.tick(time);
    this.pool.tick(time);
    const f = this.human.focus;
    this.cursor.setVisible(f != null && !this.g.flow.auto);
    if (f != null) {
      this.cursor.setPosition(cellX(f), cellY(f));
      this.cursor.setScale(this.human.picked ? 1 + Math.sin(time / 120) * 0.04 : 0.94).setAlpha(this.human.picked ? 1 : 0.7);
    }
    if (this.pendingEnd && time >= this.pendingEnd.at) {
      const { fn } = this.pendingEnd;
      this.pendingEnd = null;
      fn();
      return;
    }
    if (this.busy || this.pendingEnd || time < this.readyAt || this.g.flow.phase === 'over') {
      this.human.read();
      return;
    }
    let intent;
    if (this.g.flow.auto) {
      if (time < this.autoAt) return;
      intent = think({ board: this.board, level: this.level, progress: this.progress, rng: this.aiRng });
    } else intent = this.human.read();
    if (intent.swap) this.attempt(intent.swap[0], intent.swap[1]);
    else if (this.g.flow.auto) this.autoAt = time + 800;
  }
}

