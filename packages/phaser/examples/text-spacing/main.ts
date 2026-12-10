// Spacing: setLetterSpacing(px) and setLineSpacing(px), tweened
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Spacing extends Phaser.Scene {
    create() {
      const text = this.add
        .text(400, 250, 'LETTER\nSPACING\nAND LINES', { fontFamily: 'Impact, Arial Black, sans-serif', fontSize: '84px', color: '#ffd166', align: 'center' })
        .setOrigin(0.5);
      const label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#e6e9ef' }).setOrigin(0.5);
      const sp = { letter: 0, line: -10 };
      this.tweens.add({
        targets: sp,
        letter: 40,
        line: 30,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          text.setLetterSpacing(sp.letter).setLineSpacing(sp.line);
          label.setText(`letterSpacing ${sp.letter.toFixed(0)}   lineSpacing ${sp.line.toFixed(0)}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Spacing }));
  stage.say('text.setLetterSpacing(px).setLineSpacing(px)');
  return stage.dispose;
};

export default mount;
