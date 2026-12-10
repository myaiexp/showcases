// Light Painting: pens on spirograph curves stamp light into a RenderTexture that slowly fades
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PENS = [
  { color: 0xff4fa8, a: 3, b: 2, r: 220, speed: 0.55 },
  { color: 0x4fd8ff, a: 5, b: 4, r: 180, speed: 0.4 },
  { color: 0xffd24f, a: 2, b: 7, r: 250, speed: 0.3 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hold the button and move to paint with your own pen.' });

  class Painting extends Phaser.Scene {
    canvas!: Phaser.GameObjects.RenderTexture;
    fade = 0.035;

    create() {
      const g = this.add.graphics();
      for (let r = 16; r > 0; r -= 2) g.fillStyle(0xffffff, 0.06 + (16 - r) * 0.012).fillCircle(16, 16, r);
      g.generateTexture('brush', 32, 32);
      g.destroy();

      // A RenderTexture the size of the game, top-left origin. It is never cleared: each frame a
      // translucent black fill fades the old strokes before the pens stamp new light on top.
      this.canvas = this.add.renderTexture(0, 0, 800, 600).setOrigin(0, 0);

      stage.slider('trail fade', { min: 0.005, max: 0.2, step: 0.005, value: this.fade, onInput: (v) => (this.fade = v) });
      stage.button('clear', { onClick: () => this.canvas.clear().render() });
    }

    override update(time: number, delta: number) {
      const t = time / 1000;
      const dt = Math.min(delta, 100) / 1000;
      this.canvas.fill(0x000000, this.fade);
      for (const pen of PENS) {
        // Stamps spread over the time since the last frame, so the line stays continuous at any frame rate.
        for (let k = 0; k < 8; k++) {
          const s = (t - (k / 8) * dt) * pen.speed;
          const x = 400 + Math.sin(pen.a * s) * pen.r * Math.cos(s * 0.31);
          const y = 300 + Math.sin(pen.b * s + 0.6) * pen.r * 0.95;
          this.canvas.stamp('brush', undefined, x, y, { tint: pen.color, scale: 0.9, blendMode: Phaser.BlendModes.ADD });
        }
      }
      const p = this.input.activePointer;
      if (p.isDown) this.canvas.stamp('brush', undefined, p.x, p.y, { tint: 0xffffff, scale: 1.4, blendMode: Phaser.BlendModes.ADD });
      // Drawing calls only queue commands; render() runs them.
      this.canvas.render();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, backgroundColor: '#000000', scene: Painting }));
  stage.say('add.renderTexture, fill(0x000000, alpha) to fade, stamp with ADD blend, render()');
  return stage.dispose;
};

export default mount;
