// A ColorMatrix filter, re-set to a different preset on a timer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xff6b6b).fillRoundedRect(0, 0, 160, 160, 28);
      g.fillStyle(0xffd166).fillCircle(52, 56, 26);
      g.fillStyle(0x6fd3ff).fillCircle(114, 62, 20);
      g.fillStyle(0x2b3a67).fillRect(30, 110, 100, 18);
      g.generateTexture('badge', 160, 160);
      g.destroy();

      const img = this.add.image(400, 270, 'badge').setScale(2.2).enableFilters();
      const cm = img.filters!.internal.addColorMatrix();
      const text = this.add.text(400, 520, '', { fontFamily: 'monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);

      const presets: [string, () => void][] = [
        ['original', () => {}],
        ['sepia()', () => cm.colorMatrix.sepia()],
        ['grayscale(1)', () => cm.colorMatrix.grayscale(1)],
        ['negative()', () => cm.colorMatrix.negative()],
        ['hue(120)', () => cm.colorMatrix.hue(120)],
        ['saturate(1.5)', () => cm.colorMatrix.saturate(1.5)],
        ['kodachrome()', () => cm.colorMatrix.kodachrome()],
        ['technicolor()', () => cm.colorMatrix.technicolor()],
        ['night(0.6)', () => cm.colorMatrix.night(0.6)],
        ['shiftToBGR()', () => cm.colorMatrix.shiftToBGR()],
      ];
      let i = 0;
      const next = () => {
        const [name, apply] = presets[i++ % presets.length]!;
        cm.colorMatrix.reset();
        apply();
        text.setText(name);
      };
      next();
      this.time.addEvent({ delay: 1200, loop: true, callback: next });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('filters.internal.addColorMatrix().colorMatrix.sepia() / hue() / negative() …');
  return stage.dispose;
};

export default mount;
