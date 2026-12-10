// Pixel-perfect versus rectangular hit areas on the same ring texture
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover the hole of each ring.' });

  class Demo extends Phaser.Scene {
    create() {
      // A ring: filled disc with the middle erased to full transparency.
      const c = this.textures.createCanvas('ring', 200, 200)!;
      const x = c.getContext();
      x.fillStyle = '#ffd166';
      x.beginPath();
      x.arc(100, 100, 98, 0, Math.PI * 2);
      x.arc(100, 100, 55, 0, Math.PI * 2, true);
      x.fill('evenodd');
      c.refresh();

      const label = (px: number, text: string) =>
        this.add.text(px, 450, text, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);
      const state = (px: number) => this.add.text(px, 500, 'idle', { fontFamily: 'monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);

      const make = (px: number, pixelPerfect: boolean) => {
        const ring = this.add.image(px, 270, 'ring').setScale(1.3);
        if (pixelPerfect) ring.setInteractive({ pixelPerfect: true, alphaTolerance: 1 });
        else ring.setInteractive();
        const s = state(px);
        ring.on('pointerover', () => (s.setText('HIT'), ring.setTint(0x9be58a)));
        ring.on('pointerout', () => (s.setText('idle'), ring.clearTint()));
      };
      make(230, false);
      make(570, true);
      label(230, 'default: bounding box');
      label(570, 'pixelPerfect: true');

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let n = 0;
        // Alternate the pointer between the middle of the hole and the ring band for both rings.
        stage.every(900, () => {
          const px = n % 4 < 2 ? 230 : 570;
          ghost.move(n % 2 === 0 ? px : px + 110, 270);
          n++;
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.setInteractive({ pixelPerfect: true, alphaTolerance: 1 })');
  return stage.dispose;
};

export default mount;
