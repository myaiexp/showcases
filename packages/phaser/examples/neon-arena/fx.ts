// Neon Arena's look: camera bloom, vignette, hit distortion, glow, and the bounded particle emitters
import * as Phaser from 'phaser';
import { COLOR } from './types.ts';

export class Fx {
  private readonly scene: Phaser.Scene;
  private readonly cam: Phaser.Cameras.Scene2D.Camera;
  private readonly barrel: Phaser.Filters.Barrel;
  private readonly boomE: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly thrustE: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly swirlE: Phaser.GameObjects.Particles.ParticleEmitter;
  private pulse: Phaser.Tweens.Tween | null = null;
  private thrustT = 0;

  constructor(scene: Phaser.Scene, preview: boolean) {
    this.scene = scene;
    this.cam = scene.cameras.main;
    this.cam.setBackgroundColor(COLOR.ink);

    // Bloom: the bright half of the picture, blurred, added back onto itself (ParallelFilters).
    const ext = this.cam.filters.external;
    const bloom = ext.addParallelFilters();
    bloom.top.addThreshold(0.5, 0.8);
    bloom.top.addBlur(preview ? 0 : 1, 2, 2, 1, 0xffffff, preview ? 3 : 5);
    bloom.blend.blendMode = Phaser.BlendModes.ADD;
    bloom.blend.amount = preview ? 0.7 : 0.8;
    // A barrel pulse on every hit, switched off in between.
    this.barrel = ext.addBarrel(1);
    this.barrel.active = false;
    // The shader paints the vignette colour solid beyond `radius`, so the radius must clear the
    // corners (~0.71); `strength` then sets how dark the edges get (sin(g * pi * strength)).
    ext.addVignette(0.5, 0.5, 1, 0.2, COLOR.ink);

    const emit = (max: number, extra: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) =>
      scene.add
        .particles(0, 0, 'spark', {
          emitting: false,
          maxAliveParticles: max,
          blendMode: Phaser.BlendModes.ADD,
          ...extra,
        })
        .setDepth(6);
    this.boomE = emit(280, {
      lifespan: { min: 280, max: 650 },
      speed: { min: 60, max: 340 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: COLOR.pink,
    });
    this.thrustE = emit(48, {
      lifespan: 300,
      speed: 0,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: COLOR.cyan,
    });
    this.swirlE = emit(110, {
      lifespan: 520,
      speed: 0,
      scale: { start: 0.45, end: 0.1 },
      alpha: { start: 0.9, end: 0 },
      tint: COLOR.violet,
    });
  }

  /** A soft halo on the player's ship (an internal Glow filter). */
  glow(ship: Phaser.GameObjects.Image, preview: boolean): void {
    ship.enableFilters();
    ship.filters!.internal.addGlow(COLOR.cyan, 3, 0, 1, false, preview ? 4 : 8, 10);
  }

  explode(x: number, y: number, color: number, count: number): void {
    this.boomE.setParticleTint(color);
    this.boomE.explode(count, x, y);
  }

  /** A puff behind the ship, `angle` pointing the way it travels. */
  thrust(x: number, y: number, angle: number, dt: number): void {
    this.thrustT -= dt;
    if (this.thrustT > 0) return;
    this.thrustT = 0.03;
    const p = this.thrustE.emitParticleAt(x - Math.cos(angle) * 14, y - Math.sin(angle) * 14, 1);
    if (!p) return;
    const spread = (Math.random() - 0.5) * 50;
    p.velocityX = -Math.cos(angle) * 130 - Math.sin(angle) * spread;
    p.velocityY = -Math.sin(angle) * 130 + Math.cos(angle) * spread;
  }

  /** One mote spiralling into an opening portal. */
  swirl(x: number, y: number, t: number): void {
    const a = t * 9 + Math.random() * 0.8;
    const p = this.swirlE.emitParticleAt(x + Math.cos(a) * 48, y + Math.sin(a) * 48, 1);
    if (!p) return;
    p.velocityX = -Math.sin(a) * 120 - Math.cos(a) * 85;
    p.velocityY = Math.cos(a) * 120 - Math.sin(a) * 85;
  }

  /** The player was hit: red flash, shake and a short barrel distortion that eases out. */
  hit(): void {
    this.cam.flash(220, 255, 40, 70);
    this.cam.shake(220, 0.008);
    this.pulse?.stop();
    this.barrel.active = true;
    this.barrel.amount = 0.72;
    this.pulse = this.scene.tweens.add({
      targets: this.barrel,
      amount: 1,
      duration: 380,
      ease: 'Cubic.out',
      onComplete: () => {
        this.barrel.active = false;
      },
    });
  }

  /** A shield soaking a hit, or a kill ram: a small shake only. */
  jolt(): void {
    this.cam.shake(120, 0.004);
  }
}
