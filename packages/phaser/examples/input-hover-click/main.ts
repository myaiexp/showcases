// Interactive buttons with hover, press and click counters
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover over the buttons and click them.' });

  class Demo extends Phaser.Scene {
    create() {
      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff];
      const buttons = colors.map((color, i) => {
        const x = 160 + i * 240;
        const box = this.add.rectangle(x, 300, 180, 120, color).setStrokeStyle(4, 0xffffff, 0);
        const count = this.add.text(x, 300, '0', { fontFamily: 'monospace', fontSize: '48px', color: '#0f131a' }).setOrigin(0.5);
        let clicks = 0;
        box.setInteractive({ useHandCursor: true });
        box.on('pointerover', () => {
          box.setStrokeStyle(4, 0xffffff, 1);
          this.tweens.add({ targets: box, scale: 1.12, duration: 120 });
        });
        box.on('pointerout', () => {
          box.setStrokeStyle(4, 0xffffff, 0);
          this.tweens.add({ targets: box, scale: 1, duration: 120 });
        });
        box.on('pointerdown', () => {
          count.setText(String(++clicks));
          this.tweens.add({ targets: box, alpha: { from: 0.4, to: 1 }, duration: 200 });
        });
        return box;
      });
      void buttons;

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let i = 0;
        stage.every(900, () => {
          const x = 160 + (i++ % 3) * 240;
          ghost.move(x, 300);
          stage.after(350, () => ghost.click(x, 300));
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("rect.setInteractive(); rect.on('pointerover' | 'pointerout' | 'pointerdown', …)");
  return stage.dispose;
};

export default mount;
