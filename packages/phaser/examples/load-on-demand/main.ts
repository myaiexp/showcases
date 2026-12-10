// Loading outside preload: this.load.image(), this.load.start(), and the filecomplete-image-<key> event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tileUrl } from './data-url.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demand extends Phaser.Scene {
    private n = 0;
    create() {
      this.add.text(400, 40, 'a tile is requested every second', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#9aa6bd' }).setOrigin(0.5);
      this.time.addEvent({ delay: 1000, loop: true, startAt: 900, callback: () => this.request() });
    }
    private request() {
      const i = this.n++;
      const key = `late-${i % 14}-${Math.floor(i / 14)}`;
      const x = 90 + (i % 7) * 100;
      const y = 150 + (Math.floor(i / 7) % 3) * 120;
      const holder = this.add.rectangle(x, y, 64, 64, 0x2a3a52).setStrokeStyle(3, 0xffffff, 0.3);
      // The per-key event fires when that one file has loaded and been processed.
      this.load.once(Phaser.Loader.Events.FILE_KEY_COMPLETE + 'image-' + key, () => {
        holder.destroy();
        const img = this.add.image(x, y, key);
        this.tweens.add({ targets: img, scale: { from: 0.3, to: 1 }, duration: 300, ease: 'Back.easeOut' });
        stage.say(`filecomplete-image-${key}: textures.exists = ${this.textures.exists(key)}`);
        if (this.n >= 21) this.time.delayedCall(1800, () => this.scene.restart());
      });
      this.load.image(key, tileUrl(i + 1));
      this.load.start();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demand }));
  stage.say('this.load.image(...); this.load.start() outside preload()');
  return stage.dispose;
};

export default mount;
