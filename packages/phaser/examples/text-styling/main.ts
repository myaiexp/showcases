// Text styling: setColor, setStroke, setShadow, setBackgroundColor, setPadding, setFontStyle, setFontSize
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Styling extends Phaser.Scene {
    create() {
      const text = this.add
        .text(400, 260, 'Phaser Text', { fontFamily: 'Georgia, serif', fontSize: '84px', color: '#ffffff' })
        .setOrigin(0.5);
      const label = this.add.text(400, 480, '', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#9be7ff' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ["setColor('#ffd166')", () => text.setColor('#ffd166')],
        ["setStroke('#ef476f', 10)", () => text.setStroke('#ef476f', 10)],
        ["setShadow(6, 6, '#000', 8, true, true)", () => text.setShadow(6, 6, '#000000', 8, true, true)],
        ["setBackgroundColor('#1d3557')", () => text.setBackgroundColor('#1d3557')],
        ['setPadding(30, 12)', () => text.setPadding(30, 12)],
        ["setFontStyle('italic bold')", () => text.setFontStyle('italic bold')],
        ['setFontSize(56)', () => text.setFontSize(56)],
        ['reset every style', () => text.setStyle({ fontFamily: 'Georgia, serif', fontSize: '84px', color: '#ffffff' }).setPadding(0).setShadow()],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1100,
        loop: true,
        startAt: 800,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(name);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Styling }));
  stage.say('every setter returns the text; each one re-renders its canvas');
  return stage.dispose;
};

export default mount;
