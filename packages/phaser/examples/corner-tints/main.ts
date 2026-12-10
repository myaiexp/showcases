// Corner tints: setTint(topLeft, topRight, bottomLeft, bottomRight) gradients across one image
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Corners extends Phaser.Scene {
    private panel!: Phaser.GameObjects.Image;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 200, 200, 30);
      g.generateTexture('plate', 200, 200);
      g.destroy();
      this.panel = this.add.image(400, 290, 'plate').setScale(2.2);
      this.tweens.add({ targets: this.panel, angle: { from: -12, to: 12 }, duration: 3200, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }

    override update(time: number) {
      const hue = (offset: number) => Phaser.Display.Color.HSVToRGB(((time / 4000) + offset) % 1, 0.8, 1).color;
      this.panel.setTint(hue(0), hue(0.25), hue(0.5), hue(0.75));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Corners }));
  stage.say('setTint(topLeft, topRight, bottomLeft, bottomRight)');
  return stage.dispose;
};

export default mount;
