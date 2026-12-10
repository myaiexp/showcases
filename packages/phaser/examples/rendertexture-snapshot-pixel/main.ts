// Reading pixels back from a RenderTexture while a probe moves across it
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRect(0, 0, 4, 120);
      g.generateTexture('bar', 4, 120);
      g.destroy();

      // 200 one-pixel-wide columns of a rainbow, stamped into a 600x120 texture.
      const strip = this.add.renderTexture(400, 200, 600, 120);
      for (let i = 0; i < 150; i++) {
        const c = Phaser.Display.Color.HSVToRGB(i / 150, 0.8, 1) as Phaser.Types.Display.ColorObject;
        strip.stamp('bar', undefined, i * 4 + 2, 60, { tint: Phaser.Display.Color.GetColor(c.r, c.g, c.b) });
      }
      strip.render();

      const probe = this.add.triangle(0, 290, 0, 0, 20, 0, 10, -18, 0xffffff);
      const swatch = this.add.rectangle(400, 420, 160, 100, 0x000000).setStrokeStyle(3, 0xffffff);
      const text = this.add.text(400, 500, '', { fontFamily: 'monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);

      this.tweens.add({
        targets: probe,
        x: { from: 110, to: 690 },
        duration: 5000,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
      // Pixel reads stall the GPU, so read a few times a second rather than every frame.
      this.time.addEvent({
        delay: 120,
        loop: true,
        callback: () => {
          strip.snapshotPixel(Phaser.Math.Clamp(probe.x - 100, 0, 599), 60, (c) => {
            const color = c as Phaser.Display.Color;
            swatch.setFillStyle(color.color);
            text.setText(`rgb(${color.red}, ${color.green}, ${color.blue})`);
          });
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('renderTexture.snapshotPixel(x, y, (color) => …) every 120 ms');
  return stage.dispose;
};

export default mount;
