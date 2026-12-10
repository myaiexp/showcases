// The same blur as an internal filter (object space) and an external one (screen space)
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
      const label = (x: number, y: number, s: string) =>
        this.add.text(x, y, s, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);

      const inner = this.add.image(230, 270, 'badge').setScale(1.4).enableFilters();
      inner.filters!.internal.addBlur(1, 8, 0, 1);
      const outer = this.add.image(570, 270, 'badge').setScale(1.4).enableFilters();
      outer.filters!.external.addBlur(1, 8, 0, 1);

      this.tweens.add({ targets: [inner, outer], rotation: Math.PI * 2, duration: 6000, repeat: -1 });
      label(230, 470, 'internal: blur turns');
      label(570, 470, 'external: blur stays flat');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('filters.internal runs before the transform, filters.external after it');
  return stage.dispose;
};

export default mount;
