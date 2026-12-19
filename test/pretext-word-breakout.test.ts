// Word Breakout's pure parts: the wall (bricks keyed by word index), its fit, and the ball physics
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { bounceRect, bouncePaddle, bounceWalls, keepSpeed, type Ball } from '../packages/pretext/examples/word-breakout/physics.ts';
import { TEXTS } from '../packages/pretext/examples/word-breakout/texts.ts';
import { buildWall, fitWallSize, wallLineHeight, wallWidth } from '../packages/pretext/examples/word-breakout/wall.ts';
import { resetPretext } from './pretext-stub.ts';

beforeEach(resetPretext);

const fontOf = (px: number): string => `700 ${px}px Test`;
const words = TEXTS[0]!.words;
const area = { w: 300, h: 150 };

describe('texts', () => {
  it('has five texts of 40 to 70 words, each with a power word', () => {
    expect(TEXTS).toHaveLength(5);
    for (const t of TEXTS) {
      expect(t.words.length).toBeGreaterThanOrEqual(40);
      expect(t.words.length).toBeLessThanOrEqual(70);
      expect(t.power.size).toBeGreaterThan(0);
      expect(t.words.join('')).not.toContain('*');
    }
  });
});

describe('fitWallSize and buildWall', () => {
  it('fits the whole paragraph in the area', () => {
    const px = fitWallSize(words, area, fontOf);
    const font = fontOf(px);
    const bricks = buildWall(words, words.map(() => true), area, font);
    expect(bricks).toHaveLength(words.length);
    expect(Math.max(...bricks.map((b) => b.y + b.h))).toBeLessThanOrEqual(area.h);
    for (const b of bricks) expect(b.x + b.w).toBeLessThanOrEqual(area.w + 1e-6);
    expect(fitWallSize(words, area, fontOf, 9, px)).toBe(px);
    // one size more would not fit
    const more = buildWall(words, words.map(() => true), area, fontOf(px + 1));
    if (px < 34) expect(Math.max(...more.map((b) => b.y + b.h))).toBeGreaterThan(area.h);
  });

  it('gives each word its own index and text', () => {
    const font = fontOf(12);
    const bricks = buildWall(words, words.map(() => true), area, font);
    expect(bricks.map((b) => b.index)).toEqual(words.map((_, i) => i));
    expect(bricks.map((b) => b.text)).toEqual(words);
  });

  it('keeps every other index when a word is removed, and nothing moves down or right', () => {
    const font = fontOf(fitWallSize(words, area, fontOf));
    const all = words.map(() => true);
    const before = new Map(buildWall(words, all, area, font).map((b) => [b.index, b]));
    for (const k of [0, 7, 23, words.length - 1]) {
      const alive = all.map((_, i) => i !== k);
      const after = buildWall(words, alive, area, font);
      expect(after.map((b) => b.index)).toEqual(words.map((_, i) => i).filter((i) => i !== k));
      for (const b of after) {
        const old = before.get(b.index)!;
        expect(b.y).toBeLessThanOrEqual(old.y);
        if (b.y === old.y) expect(b.x).toBeLessThanOrEqual(old.x + 1e-6);
        if (b.index < k) expect([b.x, b.y]).toEqual([old.x, old.y]);
      }
    }
  });

  it('shrinks to nothing when no word is alive', () => {
    expect(buildWall(words, words.map(() => false), area, fontOf(12))).toEqual([]);
  });

  it('wallWidth is the widest line and keeps the same line breaks', () => {
    const font = fontOf(12);
    const w = wallWidth(words, font, area.w);
    expect(w).toBeLessThanOrEqual(area.w);
    const a = buildWall(words, words.map(() => true), area, font);
    const b = buildWall(words, words.map(() => true), { w, h: area.h }, font);
    expect(b.map((x) => x.line)).toEqual(a.map((x) => x.line));
    expect(wallLineHeight(font)).toBe(16);
  });
});

describe('physics', () => {
  const ball = (o: Partial<Ball>): Ball => ({ x: 0, y: 0, vx: 0, vy: 0, r: 5, ...o });

  it('bounces off the underside of a brick and pushes the ball out', () => {
    const b = ball({ x: 50, y: 112, vy: -100 });
    expect(bounceRect(b, { x: 40, y: 100, w: 30, h: 10 })).toBe(true);
    expect(b.vy).toBeGreaterThan(0);
    expect(b.y).toBeGreaterThanOrEqual(115);
  });

  it('misses a brick it does not touch', () => {
    expect(bounceRect(ball({ x: 10, y: 10, vy: 5 }), { x: 40, y: 100, w: 30, h: 10 })).toBe(false);
  });

  it('sends the ball left or right by where it lands on the paddle', () => {
    const p = { x: 100, y: 200, w: 80, h: 4 };
    const mid = ball({ x: 100, y: 199, vy: 100 });
    expect(bouncePaddle(mid, p, 300)).toBe(true);
    expect(mid.vx).toBeCloseTo(0);
    expect(mid.vy).toBeLessThan(0);
    const right = ball({ x: 130, y: 199, vy: 100 });
    bouncePaddle(right, p, 300);
    expect(right.vx).toBeGreaterThan(50);
    expect(Math.hypot(right.vx, right.vy)).toBeCloseTo(300);
    expect(bouncePaddle(ball({ x: 100, y: 199, vy: -100 }), p, 300)).toBe(false);
  });

  it('reflects off the side and top walls and keeps the ball from running flat', () => {
    const b = ball({ x: 2, y: 2, vx: -50, vy: -50 });
    expect(bounceWalls(b, 200, 30)).toBe(true);
    expect(b.vx).toBeGreaterThan(0);
    expect(b.vy).toBeGreaterThan(0);
    const flat = ball({ vx: 300, vy: 1 });
    keepSpeed(flat, 300);
    expect(Math.abs(flat.vy)).toBeGreaterThan(80);
    expect(Math.hypot(flat.vx, flat.vy)).toBeCloseTo(300);
  });
});

describe('Game', () => {
  it('plays: a launched ball breaks words, scores, and the wall closes up', async () => {
    const { Game } = await import('../packages/pretext/examples/word-breakout/game.ts');
    const g = new Game((t, f) => t.length * Number(/(\d+)px/.exec(f)![1]) * 0.5);
    g.restart();
    g.resize(390, 560);
    const total = g.aliveCount;
    for (let i = 0; i < 120; i++) g.step(1 / 60);
    expect(g.phase).toBe('ready');
    g.launch();
    for (let i = 0; i < 60 * 40 && g.balls === 3 && g.level === 1; i++) {
      g.setPaddle(g.ball.x);
      g.step(1 / 60);
    }
    expect(g.aliveCount).toBeLessThan(total);
    expect(g.score).toBeGreaterThan(0);
    expect(g.particles.some((p) => p.on) || g.score > 0).toBe(true);
  });
});
