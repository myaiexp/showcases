// Typewriter: setText and appendText on a timer, setMaxLines to cap the lines drawn
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SCRIPT = [
  'Booting scene... ok',
  'Loading textures... ok',
  'Reticulating splines... ok',
  'Warming up tweens... ok',
  'Ready.',
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Typewriter extends Phaser.Scene {
    create() {
      this.add.rectangle(400, 270, 720, 400, 0x0b1320).setStrokeStyle(3, 0x2a3a52);
      const term = this.add.text(70, 90, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#7dffb0', lineSpacing: 14 }).setMaxLines(5);
      const cursor = this.add.rectangle(0, 0, 18, 34, 0x7dffb0).setOrigin(0);
      this.tweens.add({ targets: cursor, alpha: 0, duration: 400, yoyo: true, repeat: -1 });

      let line = 0;
      let ch = 0;
      this.time.addEvent({
        delay: 55,
        loop: true,
        callback: () => {
          if (line >= SCRIPT.length) {
            // Done: hold, then start over.
            ch++;
            if (ch > 20) {
              term.setText('');
              line = 0;
              ch = 0;
            }
            return;
          }
          const s = SCRIPT[line]!;
          // The first character of a line starts it with appendText (adds a newline); the rest extend it.
          if (ch === 0) term.appendText(s[0]!, line > 0);
          else term.appendText(s[ch]!, false);
          ch++;
          if (ch >= s.length) {
            line++;
            ch = 0;
          }
          const b = term.getBottomLeft();
          const last = term.text.split('\n').pop()!;
          cursor.setPosition(term.x + last.length * 20.4 + 2, b.y! - 40);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Typewriter }));
  stage.say('text.appendText(char, addCR) from a timer; setMaxLines(5)');
  return stage.dispose;
};

export default mount;
