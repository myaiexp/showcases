// Compose a sprite once with RenderTexture.draw(), register it with saveTexture(), reuse it by key
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // Build the badge out of shapes in a Container that is never shown.
      const parts = this.add.container(0, 0, [
        this.add.circle(64, 64, 60, 0x3b82f6),
        this.add.circle(64, 64, 44, 0xf8fafc),
        this.add.star(64, 64, 5, 14, 34, 0xf59e0b),
      ]);
      const rt = this.make.renderTexture({ width: 128, height: 128 }, false);
      rt.draw(parts);
      rt.render();
      rt.saveTexture('badge');
      parts.destroy();

      // After saveTexture the key works like any other texture.
      for (let i = 0; i < 18; i++) {
        const img = this.add.image(80 + (i % 6) * 128, 130 + Math.floor(i / 6) * 150, 'badge').setScale(0.6 + (i % 3) * 0.2);
        this.tweens.add({ targets: img, angle: 360, duration: 3000 + i * 150, repeat: -1 });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("rt.draw(container); rt.render(); rt.saveTexture('badge'); this.add.image(x, y, 'badge')");
  return stage.dispose;
};

export default mount;
