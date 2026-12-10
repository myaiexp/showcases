// Event-driven keyboard input: per-key events and a typed-word combo
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORD = 'PHASER';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the game, then type P-H-A-S-E-R. Any other key lights its tile too.' });

  class Demo extends Phaser.Scene {
    create() {
      const tiles = new Map<string, Phaser.GameObjects.Rectangle>();
      const letters = 'QWERTYUIOPASDFGHJKLZXCVBNM';
      const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
      rows.forEach((row, r) => {
        [...row].forEach((ch, i) => {
          const x = 400 + (i - (row.length - 1) / 2) * 68;
          const y = 280 + r * 74;
          const tile = this.add.rectangle(x, y, 60, 60, 0x1e293b).setStrokeStyle(2, 0x475569);
          this.add.text(x, y, ch, { fontFamily: 'monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);
          tiles.set(ch, tile);
        });
      });
      void letters;

      const banner = this.add.text(400, 110, WORD.toLowerCase() + '?', { fontFamily: 'monospace', fontSize: '60px', color: '#9aa4b2' }).setOrigin(0.5);
      const progress = this.add.text(400, 170, '', { fontFamily: 'monospace', fontSize: '24px', color: '#ffd166' }).setOrigin(0.5);

      const kb = this.input.keyboard!;
      kb.on('keydown', (e: KeyboardEvent) => tiles.get(e.key.toUpperCase())?.setFillStyle(0xffd166));
      kb.on('keyup', (e: KeyboardEvent) => tiles.get(e.key.toUpperCase())?.setFillStyle(0x1e293b));

      const combo = kb.createCombo(WORD, { resetOnWrongKey: true, resetOnMatch: true });
      kb.on('keydown', () => progress.setText('matched ' + '■'.repeat(combo.index) + '□'.repeat(WORD.length - combo.index)));
      kb.on('keycombomatch', () => {
        banner.setText('PHASER!').setColor('#9be58a');
        this.tweens.add({ targets: banner, scale: { from: 1.4, to: 1 }, duration: 400, ease: 'back.out' });
        this.time.delayedCall(1400, () => banner.setText(WORD.toLowerCase() + '?').setColor('#9aa4b2'));
      });

      if (stage.preview) {
        // Type the word on a loop by sending real key events to the keyboard target.
        let i = 0;
        stage.every(380, () => {
          const ch = WORD[i++ % (WORD.length + 3)] ?? 'M';
          const init = { key: ch.toLowerCase(), code: 'Key' + ch, keyCode: ch.charCodeAt(0), which: ch.charCodeAt(0), bubbles: true };
          stage.root.dispatchEvent(new KeyboardEvent('keydown', init));
          stage.after(200, () => stage.root.dispatchEvent(new KeyboardEvent('keyup', init)));
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("input.keyboard.on('keydown'), createCombo('PHASER'), on('keycombomatch')");
  return stage.dispose;
};

export default mount;
