// Neon Bloom: shapes on a grid, made to glow by a camera bloom built from ParallelFilters
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NEON = [0xff3fa4, 0x34e0ff, 0xb6ff4a, 0xffb020];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Neon extends Phaser.Scene {
    orbiters: { shape: Phaser.GameObjects.Shape; radius: number; speed: number; phase: number }[] = [];

    create() {
      const grid = this.add.grid(400, 300, 840, 640, 40, 40, 0x07070f);
      grid.setStrokeStyle(1, 0x2a1f5c, 1);

      // A star in the middle, with its own glow filter (game objects call enableFilters first).
      const star = this.add.star(400, 300, 6, 34, 78).setStrokeStyle(5, 0xffe066);
      star.enableFilters();
      const glow = star.filters!.internal.addGlow(0xffb020, 6, 0, 1);
      this.tweens.add({ targets: star, angle: 360, duration: 9000, repeat: -1 });
      this.tweens.add({ targets: glow, outerStrength: 12, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      // Outlined shapes on circular orbits, moved in update().
      for (let i = 0; i < 12; i++) {
        const color = NEON[i % NEON.length]!;
        const shape =
          i % 3 === 0
            ? this.add.circle(0, 0, 18).setStrokeStyle(4, color)
            : i % 3 === 1
              ? this.add.rectangle(0, 0, 30, 30).setStrokeStyle(4, color)
              : this.add.triangle(0, 0, 0, 30, 15, 0, 30, 30).setStrokeStyle(4, color);
        this.orbiters.push({ shape, radius: 130 + (i % 4) * 45, speed: 0.4 + (i % 5) * 0.12, phase: (i / 12) * Math.PI * 2 });
      }

      // Bloom: the top path keeps only the bright pixels and blurs them, then adds them back on.
      const cam = this.cameras.main;
      const bloom = cam.filters.internal.addParallelFilters();
      bloom.top.addThreshold(0.35, 0.9);
      bloom.top.addBlur(1, 2, 2, 1.4);
      bloom.blend.blendMode = Phaser.BlendModes.ADD;
      bloom.blend.amount = 1.2;

      // Screen-space vignette and a gentle barrel bulge, applied after the camera transform.
      const vignette = cam.filters.external.addVignette(0.5, 0.5, 0.6, 0.6);
      const barrel = cam.filters.external.addBarrel(1.06);

      stage.toggle('bloom', { checked: true, onChange: (on) => bloom.setActive(on) });
      stage.toggle('star glow', { checked: true, onChange: (on) => glow.setActive(on) });
      stage.toggle('vignette', { checked: true, onChange: (on) => vignette.setActive(on) });
      stage.slider('barrel', { min: 0.8, max: 1.3, step: 0.01, value: 1.06, onInput: (v) => (barrel.amount = v) });
    }

    override update(time: number) {
      const t = time / 1000;
      for (const o of this.orbiters) {
        const a = o.phase + t * o.speed;
        o.shape.setPosition(400 + Math.cos(a) * o.radius, 300 + Math.sin(a) * o.radius * 0.62);
        o.shape.rotation = a * 2;
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Neon }));
  stage.say('camera addParallelFilters (threshold + blur, ADD), addGlow, addVignette, addBarrel');
  return stage.dispose;
};

export default mount;
