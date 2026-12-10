// Gradient fills: fillGradientStyle(tl, tr, bl, br) and lineGradientStyle(width, tl, tr, bl, br)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Gradients extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const hue = (o: number) => Phaser.Display.Color.HSVToRGB(((time / 5000) + o) % 1, 0.8, 1).color;
      const g = this.gfx.clear();
      g.fillGradientStyle(hue(0), hue(0.25), hue(0.5), hue(0.75), 1);
      g.fillRect(60, 60, 340, 330);
      g.fillGradientStyle(0xffffff, 0xffffff, hue(0.5), hue(0.5), 1, 1, 0.2, 0.2);
      g.fillCircle(600, 220, 140);
      g.lineGradientStyle(14, hue(0.1), hue(0.4), hue(0.7), hue(0.9), 1);
      g.strokeRoundedRect(100, 440, 600, 100, 30);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Gradients }));
  stage.say('fillGradientStyle(tl, tr, bl, br, alphas…) and lineGradientStyle(width, …)');
  return stage.dispose;
};

export default mount;
