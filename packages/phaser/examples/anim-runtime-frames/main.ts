// Runtime edits: anims.get(key), addFrame, removeFrameAt, frames and toJSON
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Edit extends Phaser.Scene {
    private strip: Phaser.GameObjects.Image[] = [];
    private label!: Phaser.GameObjects.Text;
    create() {
      makeBlobSheet(this, 'blob');
      this.anims.create({ key: 'grow', frames: this.anims.generateFrameNumbers('blob', { start: 0, end: 1 }), frameRate: 6, repeat: -1 });
      this.add.sprite(400, 170, 'blob').setScale(3.4).play('grow');
      this.label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);

      const anim = this.anims.get('grow')!;
      const steps: [string, () => void][] = [
        ['addFrame(frames 2-3)', () => anim.addFrame(this.anims.generateFrameNumbers('blob', { start: 2, end: 3 }))],
        ['addFrame(run 4-7)', () => anim.addFrame(this.anims.generateFrameNumbers('blob', { start: 4, end: 7 }))],
        ['addFrame(attack 8-11)', () => anim.addFrame(this.anims.generateFrameNumbers('blob', { start: 8, end: 11 }))],
        ['removeFrameAt(0) x6', () => [0, 1, 2, 3, 4, 5].forEach(() => anim.removeFrameAt(0))],
        ['removeFrameAt(0) x4', () => [0, 1, 2, 3].forEach(() => anim.removeFrameAt(0))],
        ['addFrame(idle 0-1) again', () => anim.addFrame(this.anims.generateFrameNumbers('blob', { start: 0, end: 1 }))],
      ];
      let i = 0;
      const refresh = () => {
        this.strip.forEach((s) => s.destroy());
        this.strip = anim.frames.map((f, k) => this.add.image(70 + (k % 12) * 55, 380 + Math.floor(k / 12) * 60, 'blob', f.textureFrame as number).setScale(0.8));
      };
      refresh();
      this.time.addEvent({
        delay: 1600,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          refresh();
          this.label.setText(`${name}  ->  ${anim.frames.length} frames`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Edit }));
  stage.say('anims.get("grow").addFrame / removeFrameAt while a sprite plays it');
  return stage.dispose;
};

export default mount;
