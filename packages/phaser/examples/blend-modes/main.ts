// Blend modes: setBlendMode(Phaser.BlendModes.X) on identical orbs over the same stripes
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES: [string, number][] = [
  ['NORMAL', Phaser.BlendModes.NORMAL],
  ['ADD', Phaser.BlendModes.ADD],
  ['MULTIPLY', Phaser.BlendModes.MULTIPLY],
  ['SCREEN', Phaser.BlendModes.SCREEN],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Blends extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      for (let r = 20; r > 0; r -= 2) {
        g.fillStyle(0xffa23d, 1 - r / 24).fillCircle(60, 60, r * 3);
      }
      g.generateTexture('orb', 120, 120);
      g.destroy();

      const colors = [0xef476f, 0xffd166, 0x06d6a0, 0x118ab2, 0x8338ec];
      MODES.forEach(([name, mode], i) => {
        const x = i * 200;
        const stripes = this.add.graphics();
        colors.forEach((c, k) => stripes.fillStyle(c).fillRect(x, k * 100, 196, 100));
        const orb = this.add.image(x + 98, 60, 'orb').setScale(1.9).setBlendMode(mode);
        this.tweens.add({ targets: orb, y: 440, duration: 2400 + i * 200, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        this.add.text(x + 98, 545, name, { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Blends }));
  stage.say('setBlendMode(Phaser.BlendModes.NORMAL | ADD | MULTIPLY | SCREEN)');
  return stage.dispose;
};

export default mount;
