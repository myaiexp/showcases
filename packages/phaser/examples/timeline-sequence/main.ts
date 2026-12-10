// Timeline: this.add.timeline([{ at, run | tween | set + target | event }, { from }]) with repeat()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Sequence extends Phaser.Scene {
    create() {
      const title = this.add.text(400, 250, 'PHASER', { fontFamily: 'Impact, Arial Black, sans-serif', fontSize: '130px', color: '#ffd166' }).setOrigin(0.5).setAlpha(0).setScale(0.4);
      const sub = this.add.text(400, 360, 'a timeline', { fontFamily: 'ui-monospace, monospace', fontSize: '44px', color: '#9be7ff' }).setOrigin(0.5).setAlpha(0);
      const bar = this.add.rectangle(100, 470, 0, 14, 0x06d6a0).setOrigin(0, 0.5);
      const note = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#8892a6' }).setOrigin(0.5);

      const timeline = this.add.timeline([
        { at: 0, run: () => note.setText('at 0: run()') },
        { at: 300, tween: { targets: title, alpha: 1, scale: 1, duration: 700, ease: 'Back.easeOut' } },
        { from: 900, run: () => note.setText('from 900: set + tween follow') },
        { from: 0, set: { alpha: 1 }, target: sub },
        { from: 100, tween: { targets: bar, width: 600, duration: 1400, ease: 'Sine.easeInOut' } },
        { at: 3200, event: 'FADE', target: title },
        { at: 3300, tween: { targets: [title, sub, bar], alpha: 0, duration: 600 } },
        { at: 4400, set: { width: 0 }, target: bar },
      ]);
      timeline.on('FADE', () => note.setText('custom event FADE'));
      timeline.repeat().play();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Sequence }));
  stage.say('this.add.timeline([{ at, run }, { from, tween }, { set, target }, { event }]).repeat().play()');
  return stage.dispose;
};

export default mount;
