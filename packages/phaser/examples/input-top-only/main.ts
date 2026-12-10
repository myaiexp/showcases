// Overlapping interactive objects and the topOnly setting
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the overlap area, and toggle topOnly with the button.' });

  class Demo extends Phaser.Scene {
    create() {
      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff];
      const boxes = colors.map((c, i) => this.add.rectangle(250 + i * 150, 270, 260, 260, c, 0.9).setStrokeStyle(3, 0xffffff).setInteractive());
      boxes.forEach((b) => b.on('pointerdown', () => this.tweens.add({ targets: b, alpha: { from: 0.3, to: 0.9 }, duration: 350 })));
      const mode = this.add.text(400, 500, '', { fontFamily: 'monospace', fontSize: '28px', color: '#e6e9ef' }).setOrigin(0.5);

      const set = (only: boolean) => {
        this.input.setTopOnly(only);
        mode.setText(only ? 'topOnly = true: one box reacts' : 'topOnly = false: all boxes under the pointer react');
      };
      set(true);
      stage.button('Toggle topOnly', { onClick: () => set(!this.input.topOnly) });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        stage.every(1400, () => {
          set(!this.input.topOnly);
          ghost.click(400, 270);
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('this.input.setTopOnly(false): every interactive object under the pointer gets the event');
  return stage.dispose;
};

export default mount;
