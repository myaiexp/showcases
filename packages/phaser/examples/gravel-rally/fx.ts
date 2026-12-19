// Gravel Rally effects: fading skid marks and gravel spray
import * as Phaser from 'phaser';
import type { Car } from './car.ts';
import type { Surface } from './track.ts';

const BRUSH = { tarmac: [0x0c0d10, 0.5], gravel: [0x6a4d2b, 0.42], grass: [0x1b2a13, 0.3] } as const;
const SPRAY = { tarmac: 0xd5d8de, gravel: 0xd9b27a, grass: 0x7c9a48 } as const;
const FADE_EVERY = 1500;
const FADE_BY = 0.1;
const WHEEL_X = 15;
const WHEEL_Y = 11;

export class Marks {
  private rt: Phaser.GameObjects.RenderTexture;
  private wipe: Phaser.GameObjects.Image;
  private ox: number;
  private oy: number;
  private k: number;
  private since = 0;
  private spray: Phaser.GameObjects.Particles.ParticleEmitter;

  /** `rect` is the world area; marks are kept at `scale` texels per px (coarser than the road). */
  constructor(scene: Phaser.Scene, rect: { x: number; y: number; width: number; height: number }, scale: number, spraying: number) {
    this.ox = rect.x;
    this.oy = rect.y;
    this.k = scale;
    const w = Math.ceil(rect.width * scale);
    const h = Math.ceil(rect.height * scale);
    this.rt = scene.add.renderTexture(rect.x, rect.y, w, h).setOrigin(0, 0).setScale(1 / scale).setDepth(2);
    // An eraser the size of the whole texture: drawn now and then at low alpha, it fades every mark.
    this.wipe = new Phaser.GameObjects.Image(scene, 0, 0, 'gr-skid').setOrigin(0, 0).setScale(w / 8, h / 4).setAlpha(FADE_BY);
    this.spray = scene.add
      .particles(0, 0, 'gr-dot', {
        emitting: false,
        maxAliveParticles: spraying,
        lifespan: { min: 280, max: 620 },
        scale: { start: 0.9, end: 0.2 },
        alpha: { start: 0.8, end: 0 },
        speedX: 0,
        speedY: 0,
      })
      .setDepth(9);
  }

  get emitter(): Phaser.GameObjects.Particles.ParticleEmitter {
    return this.spray;
  }

  /** Marks from both rear tyres while the car scrubs, and spray flung backwards. */
  lay(c: Car, surface: Surface, dt: number): void {
    if (c.skid < 0.18) return;
    const ca = Math.cos(c.a);
    const sa = Math.sin(c.a);
    const vx = c.u * ca - c.v * sa;
    const vy = c.u * sa + c.v * ca;
    const speed = Math.hypot(vx, vy);
    const dir = Math.atan2(vy, vx);
    const [tint, alpha] = BRUSH[surface];
    const len = Math.min(26, speed * dt * 1.5 + 3);
    for (const side of [-1, 1]) {
      const wx = c.x - ca * WHEEL_X - sa * WHEEL_Y * side;
      const wy = c.y - sa * WHEEL_X + ca * WHEEL_Y * side;
      this.rt.stamp('gr-skid', undefined, (wx - this.ox) * this.k, (wy - this.oy) * this.k, {
        rotation: dir,
        scaleX: (len / 8) * this.k,
        scaleY: 1.3 * this.k,
        tint,
        alpha: alpha * Math.min(1, c.skid + 0.3),
      });
      if (surface !== 'tarmac' || c.skid > 0.5) {
        const p = this.spray.emitParticleAt(wx, wy, 1);
        if (p) {
          p.velocityX = -vx * 0.25 + (Math.random() - 0.5) * 110;
          p.velocityY = -vy * 0.25 + (Math.random() - 0.5) * 110;
          p.tint = SPRAY[surface];
        }
      }
    }
  }

  /** Call every frame: draws what was stamped and, every 1.5 s, fades the old marks a little. */
  tick(delta: number): void {
    this.since += delta;
    if (this.since >= FADE_EVERY) {
      this.since = 0;
      this.rt.erase(this.wipe, 0, 0);
    }
    this.rt.render();
  }

  clear(): void {
    this.rt.clear();
    this.rt.render();
    this.spray.killAll();
  }

  /** The objects the minimap camera must not draw. */
  objects(): Phaser.GameObjects.GameObject[] {
    return [this.rt, this.spray];
  }
}
