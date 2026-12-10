// Word wrap: wordWrap: { width }, setWordWrapWidth() and getWrappedText()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BODY =
  'A Phaser Text object wraps its words to a pixel width. Change the width and the same paragraph flows into more or fewer lines, with no other code.';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Wrap extends Phaser.Scene {
    create() {
      const column = this.add.rectangle(60, 40, 300, 440, 0x1d3557, 0.6).setOrigin(0);
      const text = this.add.text(60, 40, BODY, { fontFamily: 'Georgia, serif', fontSize: '34px', color: '#f1faee', wordWrap: { width: 300 } });
      const info = this.add.text(60, 490, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' });
      this.add.text(520, 300, 'wordWrap\nwidth', { fontFamily: 'ui-monospace, monospace', fontSize: '40px', color: '#8892a6', align: 'center' }).setOrigin(0.5);

      const w = { v: 300 };
      this.tweens.add({
        targets: w,
        v: 700,
        duration: 3200,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          text.setWordWrapWidth(Math.round(w.v));
          column.setSize(Math.round(w.v), 440);
          info.setText(`setWordWrapWidth(${Math.round(w.v)})  ->  ${text.getWrappedText().length} lines`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Wrap }));
  stage.say('text.setWordWrapWidth(width); getWrappedText() returns the lines');
  return stage.dispose;
};

export default mount;
