// Loader events: progress, filecomplete, complete, with images from data: URLs made on a canvas
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tileUrl } from './data-url.ts';

const COUNT = 18;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Progress extends Phaser.Scene {
    private target = 0;
    private shown = 0;
    private bar!: Phaser.GameObjects.Rectangle;
    private label!: Phaser.GameObjects.Text;
    private tiles: Phaser.GameObjects.Image[] = [];
    private round = 0;
    create() {
      this.add.rectangle(400, 460, 680, 28).setStrokeStyle(3, 0xffffff, 0.5);
      this.bar = this.add.rectangle(60, 460, 0, 28, 0x06d6a0).setOrigin(0, 0.5);
      this.label = this.add.text(400, 505, '', { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);
      this.start();
    }
    private start() {
      this.round++;
      this.target = 0;
      this.shown = 0;
      this.tiles.forEach((t) => t.destroy());
      this.tiles = [];
      const keys = Array.from({ length: COUNT }, (_, i) => `r${this.round}-tile-${i}`);
      // The loader works outside preload() too: queue files, then call start().
      keys.forEach((key, i) => this.load.image(key, tileUrl(i + 1)));
      this.load.on('progress', (p: number) => (this.target = p));
      this.load.on('filecomplete', (key: string) => {
        const i = keys.indexOf(key);
        if (i < 0) return;
        const tile = this.add.image(110 + (i % 9) * 72, 130 + Math.floor(i / 9) * 90, key);
        this.tweens.add({ targets: tile, scale: { from: 0, to: 1 }, duration: 250, ease: 'Back.easeOut' });
        this.tiles.push(tile);
        this.label.setText(`filecomplete: ${key}`);
      });
      this.load.once('complete', () => {
        this.label.setText(`complete: ${COUNT} files, textures.exists = ${this.textures.exists(keys[0]!)}`);
        this.load.off('progress');
        this.load.off('filecomplete');
        this.time.delayedCall(2600, () => {
          keys.forEach((k) => this.textures.remove(k));
          this.start();
        });
      });
      this.load.start();
    }
    override update(_t: number, dt: number) {
      // Ease the bar so a fast load is still visible.
      this.shown += (this.target - this.shown) * Math.min(1, dt / 220);
      this.bar.width = 680 * this.shown;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Progress }));
  stage.say('this.load.on("progress" | "filecomplete" | "complete"); this.load.start()');
  return stage.dispose;
};

export default mount;
