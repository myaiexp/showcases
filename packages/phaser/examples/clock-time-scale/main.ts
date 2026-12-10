// Time scale and pausing: this.time.timeScale, timer.timeScale, this.time.paused, timer.paused
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Scale extends Phaser.Scene {
    create() {
      const timers: Phaser.Time.TimerEvent[] = [];
      const labels = ['normal', 'timer.timeScale = 2', 'timer.paused (toggled)'];
      const dots = labels.map((label, i) => {
        const y = 110 + i * 120;
        this.add.text(60, y - 60, label, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' });
        return this.add.circle(100, y, 30, Phaser.Display.Color.HSVToRGB(i / 3, 0.7, 1).color);
      });
      dots.forEach((dot, i) => {
        let dir = 1;
        timers.push(
          this.time.addEvent({
            delay: 600,
            loop: true,
            callback: () => {
              dir = -dir;
              this.tweens.add({ targets: dot, x: dir > 0 ? 100 : 700, duration: 150 });
            },
          }),
        );
      });
      timers[1]!.timeScale = 2;
      const label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#ffd166' }).setOrigin(0.5);
      const steps: [string, () => void][] = [
        ['time.timeScale = 0.4 (every timer slows)', () => (this.time.timeScale = 0.4)],
        ['time.timeScale = 1', () => (this.time.timeScale = 1)],
        ['timers[2].paused = true', () => (timers[2]!.paused = true)],
        ['timers[2].paused = false', () => (timers[2]!.paused = false)],
        ['time.paused = true (everything stops)', () => (this.time.paused = true)],
        ['time.paused = false', () => (this.time.paused = false)],
      ];
      let k = 0;
      // The control timer is on the page clock, so it keeps running while this.time is paused.
      stage.every(1700, () => {
        const [name, run] = steps[k++ % steps.length]!;
        run();
        label.setText(name);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Scale }));
  stage.say('scene clock: timeScale, paused; per timer: timeScale, paused');
  return stage.dispose;
};

export default mount;
