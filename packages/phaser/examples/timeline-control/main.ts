// Timeline control: if, pause(), resume(), timeScale, reset() and getProgress()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Control extends Phaser.Scene {
    private timeline!: Phaser.Time.Timeline;
    private bar!: Phaser.GameObjects.Rectangle;
    create() {
      const lamps = Array.from({ length: 6 }, (_, i) => this.add.circle(120 + i * 112, 200, 36, 0x2a3a52).setStrokeStyle(3, 0xffffff, 0.3));
      let allowOdd = true;
      this.timeline = this.add.timeline(
        lamps.map((lamp, i) => ({
          at: 500 + i * 600,
          // Odd lamps are skipped while allowOdd is false: the event is marked done, its action is not run.
          if: () => i % 2 === 0 || allowOdd,
          run: () => {
            lamp.setFillStyle(Phaser.Display.Color.HSVToRGB(i / 6, 0.7, 1).color);
          },
        })),
      );
      this.timeline.play();
      this.bar = this.add.rectangle(100, 380, 0, 24, 0x06d6a0).setOrigin(0, 0.5);
      this.add.rectangle(100, 380, 600, 24).setOrigin(0, 0.5).setStrokeStyle(3, 0xffffff, 0.5);
      this.add.text(100, 340, 'timeline.getProgress()', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' });
      const label = this.add.text(400, 500, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#ffd166' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['timeScale = 2', () => (this.timeline.timeScale = 2)],
        ['pause()', () => this.timeline.pause()],
        ['resume()', () => this.timeline.resume()],
        ['reset(), if(): odd lamps off', () => {
          allowOdd = false;
          lamps.forEach((l) => l.setFillStyle(0x2a3a52));
          this.timeline.timeScale = 1;
          this.timeline.reset();
        }],
        ['reset(), if(): all lamps on', () => ((allowOdd = true), lamps.forEach((l) => l.setFillStyle(0x2a3a52)), this.timeline.reset())],
      ];
      let k = 0;
      this.time.addEvent({
        delay: 1800,
        loop: true,
        startAt: 800,
        callback: () => {
          const [name, run] = steps[k++ % steps.length]!;
          run();
          label.setText(`timeline.${name}`);
        },
      });
    }
    override update() {
      this.bar.width = this.timeline.getProgress() * 600;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Control }));
  stage.say('timeline events with if; timeline pause / resume / timeScale / reset');
  return stage.dispose;
};

export default mount;
