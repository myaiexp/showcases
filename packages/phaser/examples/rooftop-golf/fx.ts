// Rooftop Golf effects: splash, sand puffs, wind streaks, chimney pops, confetti, aim line
import type * as Phaser from 'phaser';
import type { FanArea } from './course.ts';
import { BALL_R, PAL } from './textures.ts';

const hex = (css: string): number => parseInt(css.slice(1), 16);

export class Fx {
  private splashE: Phaser.GameObjects.Particles.ParticleEmitter;
  private sandE: Phaser.GameObjects.Particles.ParticleEmitter;
  private windE: Phaser.GameObjects.Particles.ParticleEmitter;
  private popE: Phaser.GameObjects.Particles.ParticleEmitter;
  private confettiE: Phaser.GameObjects.Particles.ParticleEmitter;
  private aim: Phaser.GameObjects.Graphics;
  private windDebt = 0;

  constructor(scene: Phaser.Scene) {
    // maxAliveParticles bounds every emitter: at the cap an emit is skipped, so nothing grows.
    const make = (cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, depth: number): Phaser.GameObjects.Particles.ParticleEmitter =>
      scene.add.particles(0, 0, 'rg-dot', { emitting: false, ...cfg }).setDepth(depth);
    this.splashE = make(
      { maxAliveParticles: 70, lifespan: { min: 500, max: 900 }, speed: { min: 90, max: 330 }, angle: { min: 0, max: 360 }, scale: { start: 0.9, end: 0.15 }, alpha: { start: 0.95, end: 0 }, tint: 0x9fe0ff },
      10,
    );
    this.sandE = make(
      { maxAliveParticles: 50, lifespan: { min: 300, max: 600 }, speed: { min: 20, max: 110 }, angle: { min: 0, max: 360 }, scale: { start: 0.7, end: 0.1 }, alpha: { start: 0.7, end: 0 }, tint: hex(PAL.sand) },
      10,
    );
    this.windE = make(
      { maxAliveParticles: 60, lifespan: { min: 500, max: 900 }, scale: { start: 0.5, end: 0.1 }, alpha: { start: 0.45, end: 0 }, tint: 0xbff6ff },
      9,
    );
    this.popE = make(
      { maxAliveParticles: 60, lifespan: { min: 400, max: 800 }, speed: { min: 60, max: 200 }, angle: { min: 0, max: 360 }, scale: { start: 0.8, end: 0 }, alpha: { start: 1, end: 0 }, tint: [hex(PAL.pink), hex(PAL.teal), hex(PAL.gold)] },
      11,
    );
    this.confettiE = make(
      { maxAliveParticles: 140, lifespan: { min: 900, max: 1700 }, speed: { min: 140, max: 520 }, angle: { min: 200, max: 340 }, gravityY: 420, scale: { start: 0.9, end: 0.5 }, alpha: { start: 1, end: 0 }, tint: [hex(PAL.pink), hex(PAL.teal), hex(PAL.gold), 0xffffff] },
      12,
    );
    this.aim = scene.add.graphics().setDepth(14);
  }

  splash(x: number, y: number): void {
    this.splashE.emitParticleAt(x, y, 26);
  }

  /** A few grains thrown while the ball ploughs through sand. */
  sand(x: number, y: number): void {
    this.sandE.emitParticleAt(x, y, 2);
  }

  /** Coloured pops where a ball enters or leaves a chimney, or drops into the cup. */
  pop(x: number, y: number, n = 14): void {
    this.popE.emitParticleAt(x, y, n);
  }

  confetti(x: number, y: number): void {
    this.confettiE.emitParticleAt(x, y, 70);
  }

  /** Streaks along each fan's blow direction. */
  wind(fans: readonly FanArea[], dt: number): void {
    this.windDebt += dt * 14 * fans.length;
    while (this.windDebt >= 1 && fans.length > 0) {
      this.windDebt -= 1;
      const f = fans[Math.floor(Math.random() * fans.length)]!;
      const x = f.x + (Math.random() - 0.5) * f.w;
      const y = f.y + (Math.random() - 0.5) * f.h;
      this.windE.setParticleSpeed(f.dir.x * 240, f.dir.y * 240);
      this.windE.emitParticleAt(x, y, 1);
    }
  }

  clear(): void {
    this.aim.clear();
  }

  /** The aim: a dotted line along the shot, a ring around the ball filling with power, a dot at the pull. */
  drawAim(x: number, y: number, angle: number, power: number, zoom: number): void {
    const g = this.aim.clear();
    if (power <= 0) return;
    const col = power < 0.5 ? 0xffffff : power < 0.8 ? 0xffd23f : 0xff5fa2;
    const len = 90 + power * 330;
    const step = 26;
    const px = 5 / Math.max(zoom, 0.4);
    for (let d = BALL_R + 16; d < len; d += step) {
      const t = (d - BALL_R) / len;
      g.fillStyle(col, 1 - t * 0.7).fillCircle(x + Math.cos(angle) * d, y + Math.sin(angle) * d, px * (1.2 - t * 0.5));
    }
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    g.fillStyle(col, 0.9).fillTriangle(
      ex + Math.cos(angle) * 22, ey + Math.sin(angle) * 22,
      ex + Math.cos(angle + 2.5) * 16, ey + Math.sin(angle + 2.5) * 16,
      ex + Math.cos(angle - 2.5) * 16, ey + Math.sin(angle - 2.5) * 16,
    );
    g.lineStyle(px * 0.9, 0xffffff, 0.25).strokeCircle(x, y, BALL_R + 9);
    g.lineStyle(px * 1.4, col, 1).beginPath().arc(x, y, BALL_R + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power).strokePath();
  }
}
