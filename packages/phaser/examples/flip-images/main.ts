// Flip: setFlip, toggleFlipX, toggleFlipY and resetFlip on an asymmetric glyph
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Flips extends Phaser.Scene {
    create() {
      // An F, so a mirror image is never mistaken for the original.
      const g = this.add.graphics();
      g.fillStyle(0x1b2230).fillRect(0, 0, 200, 240);
      g.fillStyle(0xffd166).fillRect(30, 30, 40, 180).fillRect(30, 30, 140, 40).fillRect(30, 110, 100, 36);
      g.fillStyle(0xef476f).fillCircle(158, 206, 18);
      g.generateTexture('glyph', 200, 240);
      g.destroy();

      const glyph = this.add.image(400, 260, 'glyph').setScale(1.6);
      this.tweens.add({ targets: glyph, y: 240, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      const steps: [string, () => void][] = [
        ['setFlip(true, false)', () => glyph.setFlip(true, false)],
        ['toggleFlipY()', () => glyph.toggleFlipY()],
        ['setFlipX(false)', () => glyph.setFlipX(false)],
        ['toggleFlipX()', () => glyph.toggleFlipX()],
        ['resetFlip()', () => glyph.resetFlip()],
      ];
      const label = this.add.text(400, 505, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#9be7ff' }).setOrigin(0.5);
      let i = 0;
      this.time.addEvent({
        delay: 1200,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(`${name}\nflipX ${glyph.flipX}  flipY ${glyph.flipY}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Flips }));
  stage.say('flip is a render toggle; scale stays positive');
  return stage.dispose;
};

export default mount;
