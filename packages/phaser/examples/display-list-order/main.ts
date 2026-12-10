// Display order: setToTop / setToBack change list position; setDepth changes the sort key
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = [0xef476f, 0xffd166, 0x06d6a0, 0x118ab2, 0x8338ec];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Order extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 150, 200, 16);
      g.generateTexture('card', 150, 200);
      g.destroy();

      const makeStack = (cx: number) =>
        COLORS.map((color, i) => {
          const card = this.add.image(cx - 120 + i * 60, 270 + (i % 2) * 30, 'card').setTint(color).setAngle(-12 + i * 6);
          return card;
        });
      const left = makeStack(210);
      const right = makeStack(590);
      this.add.text(210, 90, 'setToTop()', { fontFamily: 'ui-monospace, monospace', fontSize: '32px', color: '#e6e9ef' }).setOrigin(0.5);
      this.add.text(590, 90, 'setDepth(n)', { fontFamily: 'ui-monospace, monospace', fontSize: '32px', color: '#e6e9ef' }).setOrigin(0.5);

      // Left: the card at the back (first in the list order) jumps to the front each tick.
      let turn = 0;
      this.time.addEvent({
        delay: 900,
        loop: true,
        callback: () => {
          left[turn % left.length]!.setToTop();
          // Right: depth values rotate instead; the display list stays as built.
          right.forEach((card, i) => card.setDepth((i + turn) % right.length));
          turn++;
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Order }));
  stage.say('same five cards: list position (left) versus depth value (right)');
  return stage.dispose;
};

export default mount;
