// Bounded particles for the caves: dust kicked up by the miner, drips from the ceiling, crystal and oil sparks
import type * as Phaser from 'phaser';
import type { Cave } from './cave.ts';
import { AIR, ROCK, tileAt, type Cell } from './reach.ts';
import { TILE } from './rules.ts';

export class Fx {
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sparks: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly drips: Phaser.GameObjects.Particles.ParticleEmitter;
  private tint = 0xffffff;
  private ceilings: Cell[] = [];

  constructor(scene: Phaser.Scene) {
    this.dust = scene.add
      .particles(0, 0, 'lc-dot', {
        emitting: false,
        lifespan: { min: 280, max: 560 },
        speed: { min: 14, max: 52 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.9, end: 0.2 },
        alpha: { start: 0.55, end: 0 },
        tint: 0x9aa6c4,
        maxAliveParticles: 28,
      })
      .setDepth(4);
    this.sparks = scene.add
      .particles(0, 0, 'lc-dot', {
        emitting: false,
        lifespan: { min: 380, max: 780 },
        speed: { min: 30, max: 120 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.3, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: { onEmit: () => this.tint },
        blendMode: 'ADD',
        maxAliveParticles: 48,
      })
      .setDepth(6);
    this.drips = scene.add
      .particles(0, 0, 'lc-drip', {
        emitting: false,
        lifespan: 620,
        speedY: { min: 10, max: 40 },
        gravityY: 700,
        alpha: { start: 0.9, end: 0.2 },
        maxAliveParticles: 10,
      })
      .setDepth(3);
  }

  /** Remembers where water can fall from: open cells with rock above. */
  load(cave: Cave): void {
    const g = cave.grid;
    this.ceilings.length = 0;
    for (let y = 1; y < g.h - 3; y++) {
      for (let x = 1; x < g.w - 1; x++) {
        if (tileAt(g, x, y) === AIR && tileAt(g, x, y - 1) === ROCK) this.ceilings.push({ x, y });
      }
    }
  }

  puff(x: number, y: number, n: number): void {
    this.dust.emitParticleAt(x, y, n);
  }

  burst(x: number, y: number, n: number, tint: number): void {
    this.tint = tint;
    this.sparks.emitParticleAt(x, y, n);
  }

  /** One drip from a ceiling cell near (x, y) but inside `reach`, if a try finds one. */
  drip(x: number, y: number, reach: number): void {
    const list = this.ceilings;
    for (let tries = 0; tries < 6 && list.length; tries++) {
      const c = list[Math.floor(Math.random() * list.length)]!;
      const px = (c.x + 0.2 + Math.random() * 0.6) * TILE;
      const py = c.y * TILE + 2;
      if (Math.hypot(px - x, py - y) < reach) {
        this.drips.emitParticleAt(px, py, 1);
        return;
      }
    }
  }
}
