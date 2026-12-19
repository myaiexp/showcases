// Starfall's look: bloom, comet trail, graze sparkles, hit and burst
import * as Phaser from 'phaser';
import { COLOR, RING_SCALE } from './types.ts';

export class Fx {
  private readonly scene: Phaser.Scene;
  private readonly cam: Phaser.Cameras.Scene2D.Camera;
  private readonly trail: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sparkle: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly boom: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly ring: Phaser.GameObjects.Image;
  private pulse: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, preview: boolean, comet: Phaser.GameObjects.Image, ring: Phaser.GameObjects.Image) {
    this.scene = scene;
    this.cam = scene.cameras.main;
    this.ring = ring;
    this.cam.setBackgroundColor(COLOR.ink);

    // Bloom: the bright half of the picture, blurred and added back (light in the card).
    const bloom = this.cam.filters.external.addParallelFilters();
    bloom.top.addThreshold(0.7, 0.8);
    bloom.top.addBlur(preview ? 0 : 1, 2, 2, 1, 0xffffff, preview ? 3 : 5);
    bloom.blend.blendMode = Phaser.BlendModes.ADD;
    bloom.blend.amount = preview ? 0.45 : 0.55;
    this.cam.filters.external.addVignette(0.5, 0.5, 1, 0.22, COLOR.ink);

    const emit = (max: number, cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) =>
      scene.add.particles(0, 0, 'dot', { maxAliveParticles: max, blendMode: Phaser.BlendModes.ADD, ...cfg }).setDepth(6);
    this.trail = emit(preview ? 30 : 56, {
      follow: comet,
      frequency: 22,
      lifespan: 520,
      speedX: { min: -14, max: 14 },
      speedY: { min: 36, max: 80 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: [COLOR.comet, COLOR.ice, COLOR.violet],
    });
    this.sparkle = emit(48, {
      emitting: false,
      lifespan: 360,
      speed: { min: 50, max: 150 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: COLOR.amber,
    });
    this.boom = emit(150, {
      emitting: false,
      lifespan: { min: 400, max: 950 },
      speed: { min: 60, max: 360 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: COLOR.comet,
    });
  }

  /** Trail on or off (off while the comet is gone). */
  setTrail(on: boolean): void {
    if (on) this.trail.start();
    else this.trail.stop();
  }

  /** A spark grazed the comet: a puff at the spark and a pulse of the graze ring. */
  graze(x: number, y: number): void {
    this.sparkle.explode(3, x, y);
    this.pulse?.stop();
    this.ring.setScale(RING_SCALE * 1.3).setAlpha(1);
    this.pulse = this.scene.tweens.add({ targets: this.ring, scale: RING_SCALE, alpha: 0.4, duration: 220, ease: 'Cubic.out' });
  }

  /** A shield soaked a hit: red-white flash and a shake. */
  hit(x: number, y: number): void {
    this.cam.flash(200, 255, 120, 110);
    this.cam.shake(260, 0.012);
    this.boom.setParticleTint(COLOR.coral);
    this.boom.explode(26, x, y);
  }

  /** The comet breaks up, or the storm ends in a shower of light. */
  burst(x: number, y: number, color: number, n: number): void {
    this.boom.setParticleTint(color);
    this.boom.explode(n, x, y);
  }

  shake(ms: number, power: number): void {
    this.cam.shake(ms, power);
  }

  /** Settles the camera for a new round: no leftover flash, shake or fade. */
  reset(): void {
    this.cam.resetFX();
    this.pulse?.stop();
    this.ring.setScale(RING_SCALE).setAlpha(0.4);
  }
}
