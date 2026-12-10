// Playback control: pause, resume, setTimeScale, updateTo, seek, restart and tween.progress
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Control extends Phaser.Scene {
    private tween!: Phaser.Tweens.Tween;
    private fill!: Phaser.GameObjects.Rectangle;
    create() {
      const ball = this.add.circle(100, 220, 36, 0x7dd3fc);
      this.tween = this.tweens.add({ targets: ball, x: 700, angle: 360, duration: 2400, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      this.fill = this.add.rectangle(100, 440, 0, 30, 0x06d6a0).setOrigin(0, 0.5);
      this.add.rectangle(100, 440, 600, 30).setOrigin(0, 0.5).setStrokeStyle(3, 0xffffff, 0.5);
      this.add.text(100, 395, 'tween.progress', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' });

      const steps: [string, () => void][] = [
        ['pause()', () => this.tween.pause()],
        ['resume()', () => this.tween.resume()],
        ['setTimeScale(0.25)', () => this.tween.setTimeScale(0.25)],
        ['setTimeScale(3)', () => this.tween.setTimeScale(3)],
        ['setTimeScale(1)', () => this.tween.setTimeScale(1)],
        ['updateTo("x", 300)', () => this.tween.updateTo('x', 300)],
        ['updateTo("x", 700)', () => this.tween.updateTo('x', 700)],
        ['seek(0)', () => this.tween.seek(0)],
        ['restart()', () => this.tween.restart()],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1500,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          stage.say(`tween.${name}`);
        },
      });
    }
    override update() {
      this.fill.width = this.tween.progress * 600;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Control }));
  stage.say('one tween, driven through its playback methods');
  return stage.dispose;
};

export default mount;
