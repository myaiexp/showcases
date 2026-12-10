// Callback args: time.addEvent({ callback, args }) and time.delayedCall(ms, cb, args); removeAllEvents()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Args extends Phaser.Scene {
    private marks: Phaser.GameObjects.GameObject[] = [];
    create() {
      const label = this.add.text(400, 540, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);
      this.schedule(label);
    }
    private stamp(row: number, color: number, tick: number) {
      const x = 80 + tick * 70;
      const mark = this.add.rectangle(x, 90 + row * 70, 56, 56, color);
      this.marks.push(mark);
      this.tweens.add({ targets: mark, scale: { from: 0.2, to: 1 }, duration: 220, ease: 'Back.easeOut' });
    }
    private schedule(label: Phaser.GameObjects.Text) {
      this.marks.forEach((m) => m.destroy());
      this.marks = [];
      for (let row = 0; row < 6; row++) {
        const color = Phaser.Display.Color.HSVToRGB(row / 6, 0.7, 1).color;
        let tick = 0;
        // The args array arrives as the callback's arguments; the delay differs per row.
        this.time.addEvent({
          delay: 250 + row * 80,
          repeat: 9,
          callback: (r: number, c: number) => this.stamp(r, c, tick++),
          args: [row, color],
        });
      }
      label.setText('addEvent({ callback, args: [row, color] }) x 6');
      // Wipe everything at once, then schedule again.
      this.time.delayedCall(5200, (text: Phaser.GameObjects.Text) => {
        text.setText('time.removeAllEvents()');
        this.time.removeAllEvents();
        this.time.delayedCall(900, () => this.schedule(text));
      }, [label]);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Args }));
  stage.say('callback args per timer; removeAllEvents() clears the scene clock');
  return stage.dispose;
};

export default mount;
