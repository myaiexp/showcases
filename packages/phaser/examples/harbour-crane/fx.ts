// Harbour Crane effects: dust, splash, wind spray, pooled score pops
import type * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';

const POPS = 6;
export const WATER_Y = 18;

export class Fx {
  private scene: Phaser.Scene;
  private dustE: Phaser.GameObjects.Particles.ParticleEmitter;
  private splashE: Phaser.GameObjects.Particles.ParticleEmitter;
  private sprayE: Phaser.GameObjects.Particles.ParticleEmitter;
  private pops: Phaser.GameObjects.Text[] = [];
  private nextPop = 0;
  private sprayDebt = 0;
  private res: number;

  constructor(scene: Phaser.Scene, res: number) {
    this.scene = scene;
    this.res = res;
    // maxAliveParticles bounds each emitter: at the cap an emit is skipped, so nothing grows.
    this.dustE = scene.add
      .particles(0, 0, 'hc-dot', {
        emitting: false,
        maxAliveParticles: 60,
        lifespan: { min: 350, max: 700 },
        speed: { min: 10, max: 60 },
        angle: { min: 195, max: 345 },
        scale: { start: 0.9, end: 0.1 },
        alpha: { start: 0.55, end: 0 },
        tint: 0xe8dcc4,
      })
      .setDepth(12);
    this.splashE = scene.add
      .particles(0, 0, 'hc-dot', {
        emitting: false,
        maxAliveParticles: 120,
        lifespan: { min: 600, max: 1200 },
        speed: { min: 90, max: 260 },
        angle: { min: 245, max: 295 },
        gravityY: 520,
        scale: { start: 1.1, end: 0.2 },
        alpha: { start: 0.9, end: 0 },
        tint: 0xdffbf5,
      })
      .setDepth(12);
    this.sprayE = scene.add
      .particles(0, 0, 'hc-dot', {
        emitting: false,
        maxAliveParticles: 70,
        lifespan: { min: 700, max: 1300 },
        speedY: { min: -60, max: -15 },
        speedX: { min: -20, max: 20 },
        gravityY: 60,
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.7, end: 0 },
        tint: 0xf4fffb,
      })
      .setDepth(12);
    for (let i = 0; i < POPS; i++) {
      const t = label(scene, 0, 0, '', { fontSize: '22px', fontStyle: '900', color: '#fff7d6', stroke: '#1c232d', strokeThickness: 4 });
      this.pops.push(t.setOrigin(0.5).setDepth(13).setVisible(false).setActive(false));
    }
  }

  dust(x: number, y: number): void {
    this.dustE.emitParticleAt(x - 18, y, 3);
    this.dustE.emitParticleAt(x + 18, y, 3);
  }

  splash(x: number, big: boolean): void {
    this.splashE.emitParticleAt(x, WATER_Y, big ? 36 : 14);
  }

  /** Wind spray along the waterline: `wind` 0..1 sets how much, `gust` -1..1 which way it blows. */
  spray(dt: number, wind: number, gust: number, cx: number): void {
    this.sprayE.gravityX = gust * 220 * Math.max(0.2, wind);
    this.sprayDebt += dt * (3 + 40 * wind);
    while (this.sprayDebt >= 1) {
      this.sprayDebt -= 1;
      this.sprayE.emitParticleAt(cx + (Math.random() - 0.5) * 460, WATER_Y + 2, 1);
    }
  }

  /** A score pop: rises and fades from world (x, y), sized to stay about 22px on screen at `zoom`. */
  pop(text: string, x: number, y: number, zoom: number, color = '#fff7d6'): void {
    const t = this.pops[this.nextPop]!;
    this.nextPop = (this.nextPop + 1) % POPS;
    this.scene.tweens.killTweensOf(t);
    t.setText(text).setColor(color).setResolution(this.res * Math.max(1, zoom));
    t.setPosition(x, y).setScale(0.4 / zoom).setAlpha(1).setVisible(true).setActive(true);
    this.scene.tweens.add({ targets: t, scale: 1 / zoom, duration: 160, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: t,
      y: y - 44 / zoom,
      alpha: 0,
      delay: 260,
      duration: 700,
      ease: 'Sine.easeIn',
      onComplete: () => t.setVisible(false).setActive(false),
    });
  }

  /** Hides pops and ends their tweens (a round reset). */
  clear(): void {
    for (const t of this.pops) {
      this.scene.tweens.killTweensOf(t);
      t.setVisible(false).setActive(false);
    }
  }
}
