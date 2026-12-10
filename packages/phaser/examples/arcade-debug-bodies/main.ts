// Debug graphics reveal each body's real shape, which can differ from the texture
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x6fd3ff).fillRoundedRect(0, 0, 120, 120, 20);
      g.fillStyle(0x0f131a).fillCircle(40, 50, 10).fillCircle(80, 50, 10);
      g.generateTexture('face', 120, 120);
      g.destroy();

      const names = ['default body', 'setSize(60, 60) + setOffset(30, 50)', 'setCircle(40, 20, 20)'];
      [0, 1, 2].forEach((i) => {
        const s = this.physics.add.image(160 + i * 240, 100 + i * 40, 'face').setBounce(0.8).setCollideWorldBounds(true);
        s.setVelocityX(i === 1 ? 0 : 60 * (i - 0.5));
        if (i === 1) s.body!.setSize(60, 60).setOffset(30, 50);
        if (i === 2) s.setCircle(40, 20, 20);
        this.add.text(160 + i * 240, 560, names[i]!, { fontFamily: 'monospace', fontSize: '14px', color: '#9aa4b2' }).setOrigin(0.5);
      });
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 600 }, debug: true, debugShowVelocity: true } },
    scene: Demo,
  }));
  stage.say('physics.arcade: { debug: true }; body.setSize(w, h).setOffset(x, y); image.setCircle(r, x, y)');
  return stage.dispose;
};

export default mount;
