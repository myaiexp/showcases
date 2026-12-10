// Gradient text: text.context.createLinearGradient() passed to setFill(), with setResolution for sharp edges
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class GradientText extends Phaser.Scene {
    private text!: Phaser.GameObjects.Text;
    private hue = 0;
    create() {
      this.text = this.add
        .text(400, 280, 'GRADIENT', { fontFamily: 'Impact, Arial Black, sans-serif', fontSize: '110px', color: '#ffffff', stroke: '#0f131a', strokeThickness: 8 })
        .setOrigin(0.5)
        .setResolution(2);
      this.time.addEvent({ delay: 120, loop: true, callback: () => this.paint() });
      this.tweens.add({ targets: this.text, scale: 1.12, duration: 1400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    private paint() {
      this.hue = (this.hue + 0.02) % 1;
      const top = Phaser.Display.Color.IntegerToColor(Phaser.Display.Color.HSVToRGB(this.hue, 0.8, 1).color).rgba;
      const bottom = Phaser.Display.Color.IntegerToColor(Phaser.Display.Color.HSVToRGB((this.hue + 0.45) % 1, 0.9, 1).color).rgba;
      // The context belongs to the text's own canvas, so the gradient runs over the text's height.
      const grad = this.text.context.createLinearGradient(0, 0, 0, this.text.height);
      grad.addColorStop(0, top);
      grad.addColorStop(1, bottom);
      this.text.setFill(grad);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: GradientText }));
  stage.say('text.setFill(text.context.createLinearGradient(…)), setResolution(2)');
  return stage.dispose;
};

export default mount;
