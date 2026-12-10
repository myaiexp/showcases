// Layers: render-order buckets with shared alpha and blend mode
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(16, 16, 16);
      g.fillStyle(0x000000, 0.2).fillCircle(21, 21, 8);
      g.generateTexture('dot', 32, 32);
      g.destroy();
      const back = this.add.layer();
      const middle = this.add.layer();
      const front = this.add.layer();
      // Layer depths decide the order of the buckets, whatever order the objects were created in.
      front.setDepth(3);
      middle.setDepth(2);
      back.setDepth(1);

      for (let i = 0; i < 12; i++) back.add(this.add.image(120 + i * 50, 220, 'dot').setScale(2.2).setTint(0x3b82f6));
      for (let i = 0; i < 12; i++) middle.add(this.add.image(145 + i * 50, 300, 'dot').setScale(2.2).setTint(0xff6b6b));
      for (let i = 0; i < 12; i++) front.add(this.add.image(170 + i * 50, 380, 'dot').setScale(2.2).setTint(0xffd166).setDepth(i % 2));

      // Alpha and blend mode on a layer apply to everything in it.
      middle.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: middle, alpha: { from: 0.2, to: 1 }, duration: 1500, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: middle.getChildren(), x: '+=80', duration: 2500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: back.getChildren(), y: '+=120', duration: 2000, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: this.tweens.stagger(60) });
      const label = (y: number, text: string) => this.add.text(400, y, text, { fontFamily: 'monospace', fontSize: '18px', color: '#9aa4b2' }).setOrigin(0.5).setDepth(10);
      label(130, 'back layer (depth 1)');
      label(470, 'front layer (depth 3)');
      label(520, 'middle layer (depth 2): ADD blend, alpha tween');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('const layer = this.add.layer(); layer.add(obj); layer.setDepth(2); layer.setBlendMode(ADD)');
  return stage.dispose;
};

export default mount;
