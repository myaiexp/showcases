// DynamicBitmapText: setDisplayCallback moves every character; setSize and setScrollX scroll a window
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeRetroFont } from './retro-font.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Wave extends Phaser.Scene {
    private ticker!: Phaser.GameObjects.DynamicBitmapText;
    create() {
      makeRetroFont(this, 'retro');
      const wave = this.add.dynamicBitmapText(60, 200, 'retro', 'WAVY LITTLE LETTERS', 40);
      wave.setDisplayCallback((data) => {
        const t = this.time.now / 300;
        data.y += Math.sin(data.index * 0.6 + t) * 28;
        data.rotation = Math.sin(data.index * 0.6 + t) * 0.4;
        data.tint.topLeft = data.tint.topRight = data.tint.bottomLeft = data.tint.bottomRight = Phaser.Display.Color.HSVToRGB(((data.index * 0.06 + t * 0.1) % 1 + 1) % 1, 0.7, 1).color;
        return data;
      });

      // A 640 x 48 window onto a longer line: scrollX moves the text inside it.
      this.ticker = this.add.dynamicBitmapText(80, 430, 'retro', 'THIS LINE IS FAR TOO LONG FOR ITS WINDOW, SO setScrollX PULLS IT ALONG...   ', 32);
      this.ticker.setSize(640, 48);
      this.add.rectangle(80, 430, 640, 36).setOrigin(0).setStrokeStyle(2, 0x457b9d);
    }
    override update(_t: number, delta: number) {
      this.ticker.scrollX += delta * 0.12;
      if (this.ticker.scrollX > 1500) this.ticker.scrollX = -640;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, pixelArt: true, scene: Wave }));
  stage.say('dynamicBitmapText.setDisplayCallback(data => …); setSize + scrollX for a window');
  return stage.dispose;
};

export default mount;
