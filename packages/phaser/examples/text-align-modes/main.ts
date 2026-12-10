// Text alignment: setAlign('left' | 'center' | 'right' | 'justify') with setFixedSize
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES = ['left', 'center', 'right', 'justify'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Align extends Phaser.Scene {
    create() {
      this.add.rectangle(400, 270, 560, 300, 0x1d3557, 0.5).setStrokeStyle(2, 0x457b9d);
      const text = this.add
        .text(400, 270, 'Short line\nA somewhat longer second line\nMid length', { fontFamily: 'Georgia, serif', fontSize: '38px', color: '#f1faee', lineSpacing: 16 })
        .setOrigin(0.5)
        .setFixedSize(540, 280);
      const label = this.add.text(400, 510, '', { fontFamily: 'ui-monospace, monospace', fontSize: '40px', color: '#ffd166' }).setOrigin(0.5);
      let i = 0;
      this.time.addEvent({
        delay: 1200,
        loop: true,
        startAt: 1100,
        callback: () => {
          const mode = MODES[i++ % MODES.length]!;
          text.setAlign(mode);
          label.setText(`setAlign('${mode}')`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Align }));
  stage.say('text.setAlign(mode) lines up multi-line text inside setFixedSize(w, h)');
  return stage.dispose;
};

export default mount;
