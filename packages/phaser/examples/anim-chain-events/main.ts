// Chaining: play() then chain(); animationstart / animationcomplete / animationcomplete-<key> events
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { BLOB_FRAMES, makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Chain extends Phaser.Scene {
    private log: string[] = [];
    private out!: Phaser.GameObjects.Text;
    create() {
      makeBlobSheet(this, 'blob');
      (['idle', 'run', 'attack'] as const).forEach((name) => {
        const [start, end] = BLOB_FRAMES[name];
        // repeat: 1 means each plays twice, so it can complete and hand over to the chain.
        this.anims.create({ key: name, frames: this.anims.generateFrameNumbers('blob', { start, end }), frameRate: 8, repeat: 1 });
      });
      this.out = this.add.text(420, 90, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef', lineSpacing: 6 });
      const blob = this.add.sprite(170, 280, 'blob').setScale(3.4);
      const note = (s: string) => {
        this.log.push(s);
        if (this.log.length > 12) this.log.shift();
        this.out.setText(this.log.join('\n'));
      };
      blob.on('animationstart', (anim: Phaser.Animations.Animation) => note(`start     ${anim.key}`));
      blob.on('animationcomplete', (anim: Phaser.Animations.Animation) => note(`complete  ${anim.key}`));
      blob.on('animationcomplete-attack', () => {
        note('-> attack done, starting over');
        this.time.delayedCall(600, () => {
          blob.play('idle');
          blob.chain(['run', 'attack']);
        });
      });
      blob.play('idle');
      blob.chain(['run', 'attack']);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Chain }));
  stage.say("sprite.play('idle'); sprite.chain(['run', 'attack']); animationcomplete events");
  return stage.dispose;
};

export default mount;
