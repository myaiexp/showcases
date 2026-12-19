// Word Breakout rules: levels, balls, bricks that tween as the paragraph reflows, particles
import { bounceRect, bouncePaddle, bounceWalls, keepSpeed, type Ball, type Rect } from './physics.ts';
import { textFor, type LevelText } from './texts.ts';
import { buildWall, fitWallSize, wallLineHeight, wallWidth, type Brick } from './wall.ts';

export type Phase = 'card' | 'ready' | 'play' | 'over';
export type Tween = { fx: number; fy: number; x: number; y: number; w: number; h: number; t0: number };
export type Particle = { on: boolean; ch: string; x: number; y: number; vx: number; vy: number; rot: number; vr: number; age: number; life: number };

export const HUD_H = 34;
export const TWEEN_MS = 250;
const STEP = 1 / 120;
const MAX_PARTICLES = 200;
const MAX_WALL_W = 720;
const POWER_SECONDS = 10;
const fontOf = (px: number): string => `700 ${px}px PxInter`;

export class Game {
  w = 0;
  h = 0;
  level = 1;
  score = 0;
  balls = 3;
  phase: Phase = 'card';
  phaseT = 0;
  clock = 0; // ms of game time; tweens run on it so a pause freezes them
  text: LevelText = textFor(1);
  alive: boolean[] = [];
  rects: Array<Tween | null> = [];
  px = 16;
  font = fontOf(16);
  lh = 21;
  wallX = 0;
  wallY = HUD_H + 14;
  wallW = 0;
  ball: Ball = { x: 0, y: 0, vx: 0, vy: 0, r: 5 };
  paddle = { x: 0, y: 0, w: 80, base: 80, h: 4 };
  power = 0;
  dir = 0; // arrow keys: -1, 0, 1
  particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({ on: false, ch: '', x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, age: 0, life: 1 }));
  private next = 0;
  private acc = 0;
  private bricks: Brick[] = [];

  /** `measure` gives the canvas width of a string in the wall font (for letter positions). */
  private measure: (text: string, font: string) => number;
  constructor(measure: (text: string, font: string) => number) {
    this.measure = measure;
  }

  get speed(): number {
    return Math.min(560, Math.max(260, this.h * 0.9)) * (1 + 0.07 * (this.level - 1));
  }
  get aliveCount(): number {
    return this.alive.filter(Boolean).length;
  }
  get liveIndices(): number[] {
    return this.bricks.map((b) => b.index);
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.paddle.y = h - 28;
    this.paddle.base = Math.max(64, Math.min(120, w * 0.2));
    this.paddle.x = Math.max(this.paddle.w / 2, Math.min(w - this.paddle.w / 2, this.paddle.x || w / 2));
    this.layoutWall(true);
    if (this.phase === 'ready' || this.phase === 'card') this.stick();
  }

  restart(): void {
    this.level = 1;
    this.score = 0;
    this.balls = 3;
    this.power = 0;
    this.particles.forEach((p) => (p.on = false));
    this.loadLevel();
  }

  private loadLevel(): void {
    this.text = textFor(this.level);
    this.alive = this.text.words.map(() => true);
    this.rects = this.text.words.map(() => null);
    this.phase = 'card';
    this.phaseT = 0;
    this.layoutWall(true);
    this.stick();
  }

  /** Fits the type to the wall area, then lays every living word out and tweens to the result. */
  private layoutWall(snap: boolean): void {
    const aw = Math.min(this.w - 28, MAX_WALL_W);
    if (aw <= 0) return;
    const area = { w: aw, h: Math.max(90, (this.h - HUD_H) * 0.46) };
    this.px = fitWallSize(this.text.words, area, fontOf);
    this.font = fontOf(this.px);
    this.lh = wallLineHeight(this.font);
    this.wallW = wallWidth(this.text.words, this.font, aw);
    this.wallX = (this.w - this.wallW) / 2;
    this.rebuild(snap);
  }

  private rebuild(snap: boolean): void {
    this.bricks = buildWall(this.text.words, this.alive, { w: this.wallW, h: 1e5 }, this.font);
    for (const b of this.bricks) {
      const old = snap ? null : this.displayed(b.index);
      const x = this.wallX + b.x;
      const y = this.wallY + b.y;
      this.rects[b.index] = { fx: old?.x ?? x, fy: old?.y ?? y, x, y, w: b.w, h: b.h, t0: this.clock };
    }
  }

  /** Where a word is drawn (and collides) right now, mid-tween included. */
  displayed(i: number): Rect | null {
    const t = this.rects[i];
    if (!t || !this.alive[i]) return null;
    const u = Math.min(1, (this.clock - t.t0) / TWEEN_MS);
    const e = 1 - (1 - u) ** 3;
    return { x: t.fx + (t.x - t.fx) * e, y: t.fy + (t.y - t.fy) * e, w: t.w, h: t.h };
  }

  private stick(): void {
    this.ball.vx = this.ball.vy = 0;
    this.ball.x = this.paddle.x;
    this.ball.y = this.paddle.y - this.ball.r - this.paddle.h / 2 - 1;
  }

  setPaddle(x: number): void {
    const half = this.paddle.w / 2;
    this.paddle.x = Math.max(half, Math.min(this.w - half, x));
  }

  launch(): void {
    if (this.phase === 'over') return this.restart();
    if (this.phase !== 'ready') return;
    this.phase = 'play';
    const a = this.paddle.x < this.w / 2 ? 0.3 : -0.3;
    this.ball.vx = Math.sin(a) * this.speed;
    this.ball.vy = -Math.cos(a) * this.speed;
  }

  private hit(i: number): void {
    const word = this.text.words[i]!;
    const r = this.displayed(i)!;
    const clean = word.replace(/[^\p{L}\p{N}]/gu, '');
    this.score += 10 * Math.max(1, clean.length);
    if (this.text.power.has(i)) this.power = POWER_SECONDS;
    this.shatter(word, r);
    this.alive[i] = false;
    this.rebuild(false);
  }

  private shatter(word: string, r: Rect): void {
    const chars = [...word];
    chars.forEach((ch, k) => {
      const x = r.x + this.measure(chars.slice(0, k).join(''), this.font);
      const p = this.particles[this.next++ % MAX_PARTICLES]!;
      Object.assign(p, {
        on: true, ch, x, y: r.y + r.h / 2,
        vx: (Math.random() - 0.5) * 110 + (x - this.ball.x) * 0.5,
        vy: -60 - Math.random() * 90, rot: 0, vr: (Math.random() - 0.5) * 6, age: 0, life: 1 + Math.random() * 0.6,
      });
    });
  }

  /** Advances by `dt` seconds (the caller clamps it). */
  step(dt: number): void {
    this.clock += dt * 1000;
    this.phaseT += dt;
    for (const p of this.particles) {
      if (!p.on) continue;
      p.age += dt;
      if (p.age > p.life || p.y > this.h + 20) p.on = false;
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
    if (this.dir) this.setPaddle(this.paddle.x + this.dir * this.w * 1.1 * dt);
    this.power = Math.max(0, this.power - dt);
    const goal = this.power > 0 ? this.paddle.base * 1.6 : this.paddle.base;
    this.paddle.w += Math.max(-300 * dt, Math.min(300 * dt, goal - this.paddle.w));
    this.setPaddle(this.paddle.x);
    if (this.phase === 'card' && this.phaseT > 1.8) this.phase = 'ready';
    if (this.phase === 'card' || this.phase === 'ready') this.stick();
    if (this.phase !== 'play') return;
    this.acc = Math.min(this.acc + dt, 0.1);
    for (; this.acc >= STEP; this.acc -= STEP) {
      this.substep(STEP);
      if (this.phase !== 'play') break;
    }
  }

  private substep(dt: number): void {
    const b = this.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    let bounced = bounceWalls(b, this.w, HUD_H);
    for (const i of this.liveIndices) {
      const r = this.displayed(i);
      if (r && bounceRect(b, r)) {
        this.hit(i);
        bounced = true;
        break;
      }
    }
    if (bouncePaddle(b, { ...this.paddle }, this.speed)) bounced = false;
    if (bounced) keepSpeed(b, this.speed);
    if (this.aliveCount === 0) {
      this.level++;
      this.loadLevel();
    } else if (b.y - b.r > this.h) {
      this.balls--;
      this.phase = this.balls > 0 ? 'ready' : 'over';
      this.phaseT = 0;
      if (this.balls > 0) this.stick();
    }
  }
}
