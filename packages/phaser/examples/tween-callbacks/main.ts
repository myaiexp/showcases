// Tween callbacks: onStart, onUpdate, onYoyo, onRepeat, onLoop, onComplete (and tween.on events)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Callbacks extends Phaser.Scene {
    private counts: Record<string, number> = {};
    private out!: Phaser.GameObjects.Text;
    create() {
      this.out = this.add.text(60, 190, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef', lineSpacing: 6 });
      this.add.rectangle(450, 120, 600, 2, 0x2a3a52);
      this.launch();
    }
    private bump(name: string) {
      this.counts[name] = (this.counts[name] ?? 0) + 1;
    }
    private launch() {
      this.counts = {};
      const ball = this.add.circle(150, 120, 24, 0xef476f);
      const tween = this.tweens.add({
        targets: ball,
        x: 750,
        duration: 600,
        yoyo: true,
        repeat: 1,
        loop: 1,
        onStart: () => this.bump('onStart'),
        onUpdate: () => this.bump('onUpdate'),
        onYoyo: () => this.bump('onYoyo'),
        onRepeat: () => this.bump('onRepeat'),
        onLoop: () => this.bump('onLoop'),
        onComplete: () => {
          this.bump('onComplete');
          this.time.delayedCall(1500, () => {
            ball.destroy();
            this.launch();
          });
        },
      });
      // The same moments are also events on the tween itself.
      tween.on('complete', () => this.bump('event "complete"'));
    }
    override update() {
      this.out.setText(Object.entries(this.counts).map(([k, v]) => `${k.padEnd(18)} x${v}`).join('\n'));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Callbacks }));
  stage.say('yoyo + repeat: 1 + loop: 1, every callback counted');
  return stage.dispose;
};

export default mount;
