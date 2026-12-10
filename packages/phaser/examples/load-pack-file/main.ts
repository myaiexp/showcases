// load.addPack(manifest): several files described as data; scene config `pack` loads even earlier
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { drawUrl, tileUrl } from './data-url.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const steps = drawUrl(256, 64, (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = `hsl(${i * 80} 70% 60%)`;
      c.fillRect(i * 64 + 8, 56 - i * 14, 48, 8 + i * 14);
    }
  });

  class Packed extends Phaser.Scene {
    constructor() {
      // `pack` in the scene config is loaded before preload() starts: good for a loading screen's own art.
      const pack = { files: [{ type: 'image', key: 'badge', url: tileUrl(7, 96) }] } as unknown as Phaser.Types.Scenes.SettingsConfig['pack'];
      super({ key: 'Packed', pack });
    }
    preload() {
      this.add.image(120, 100, 'badge');
      this.load.addPack({
        main: {
          files: [
            { type: 'image', key: 'tile-a', url: tileUrl(1) },
            { type: 'image', key: 'tile-b', url: tileUrl(2) },
            { type: 'spritesheet', key: 'bars', url: steps, frameConfig: { frameWidth: 64, frameHeight: 64 } },
          ],
        },
      });
    }
    create() {
      this.add.text(120, 170, "scene config `pack`", { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5);
      this.add.image(300, 200, 'tile-a').setScale(1.6);
      this.add.image(420, 200, 'tile-b').setScale(1.6);
      this.add.text(360, 290, "load.addPack(manifest)", { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5);
      const bars = this.add.sprite(620, 200, 'bars').setScale(2);
      let i = 0;
      this.time.addEvent({ delay: 450, loop: true, callback: () => bars.setFrame(i++ % 4) });
      this.add.text(400, 440, `textures loaded: ${['badge', 'tile-a', 'tile-b', 'bars'].filter((k) => this.textures.exists(k)).join(', ')}`, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Packed }));
  stage.say('this.load.addPack({ section: { files: [{ type, key, url }] } })');
  return stage.dispose;
};

export default mount;
