// Tween chain: this.tweens.chain({ targets, tweens: [...], loop }) runs steps in sequence
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const STEPS = ['x: 650  Power2', 'y: 340  Bounce.easeOut', 'scale: 2  Back', 'x: 150, angle  Sine.easeInOut', 'alpha 0 then 1'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Chain extends Phaser.Scene {
    private chain!: Phaser.Tweens.TweenChain;
    private list!: Phaser.GameObjects.Text;
    create() {
      const ball = this.add.rectangle(150, 120, 70, 70, 0xffd166).setStrokeStyle(5, 0xffffff);
      this.list = this.add.text(400, 520, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);
      this.chain = this.tweens.chain({
        targets: ball,
        loop: -1,
        loopDelay: 500,
        tweens: [
          { x: 650, duration: 700, ease: 'Power2' },
          { y: 340, duration: 900, ease: 'Bounce.easeOut' },
          { scale: 2, duration: 500, ease: 'Back' },
          { x: 150, angle: 360, duration: 900, ease: 'Sine.easeInOut' },
          { alpha: 0, duration: 300, yoyo: true },
          // The last step puts everything back for the next loop.
          { y: 120, scale: 1, angle: 0, duration: 400 },
        ],
      });
    }
    override update() {
      const i = this.chain.currentIndex;
      this.list.setText(`step ${i + 1}/${STEPS.length + 1}: ${STEPS[i] ?? 'reset'}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Chain }));
  stage.say('this.tweens.chain({ targets, tweens: [ … ], loop: -1 })');
  return stage.dispose;
};

export default mount;
