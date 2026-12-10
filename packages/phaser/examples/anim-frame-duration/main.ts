// Per-frame duration in frames: [{ key, frame, duration }], and the animationupdate event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Durations extends Phaser.Scene {
    create() {
      makeBlobSheet(this, 'blob');
      // Same four frames, but frame 11 is held for an extra 700 ms.
      this.anims.create({
        key: 'strike',
        frames: [
          { key: 'blob', frame: 8 },
          { key: 'blob', frame: 9 },
          { key: 'blob', frame: 10 },
          { key: 'blob', frame: 11, duration: 700 },
        ],
        frameRate: 8,
        repeat: -1,
      });
      const hero = this.add.sprite(400, 200, 'blob').setScale(4).play('strike');
      const strip = [0, 1, 2, 3].map((i) => this.add.rectangle(250 + i * 100, 440, 80, 80, 0x2a3a52).setStrokeStyle(3, 0xffffff, 0.4));
      [8, 9, 10, 11].forEach((f, i) => this.add.image(250 + i * 100, 440, 'blob', f).setScale(1.1));
      const label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);

      hero.on('animationupdate', (_a: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
        strip.forEach((r, i) => r.setFillStyle(i === frame.index - 1 ? 0xffd166 : 0x2a3a52));
        label.setText(`animationupdate: frame.index ${frame.index}`);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Durations }));
  stage.say('frames: [{ key, frame, duration }], sprite.on("animationupdate")');
  return stage.dispose;
};

export default mount;
