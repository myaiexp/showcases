// Transparent canvas: transparent: true lets the DOM behind the game show through
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // The "page" behind the game: a plain CSS gradient on the scene box.
  stage.root.style.background = 'linear-gradient(135deg, #ff7a59 0%, #7b4dff 55%, #1fd1c5 100%)';

  class Glass extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1).fillCircle(40, 40, 40);
      g.generateTexture('puck', 80, 80);
      g.destroy();
      for (let i = 0; i < 7; i++) {
        const puck = this.add.image(120 + i * 90, 300, 'puck').setAlpha(0.35 + (i % 3) * 0.2).setScale(0.8 + (i % 4) * 0.35);
        puck.setTint(i % 2 ? 0xffffff : 0x0f131a);
        this.tweens.add({
          targets: puck,
          y: 300 + (i % 2 ? -170 : 170),
          duration: 1500 + i * 180,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      }
      this.add.text(400, 300, 'transparent: true', { fontFamily: 'ui-monospace, monospace', fontSize: '56px', color: '#ffffff' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, transparent: true, scene: Glass }));
  stage.say('transparent: true; the gradient is CSS on the box behind the canvas');
  return stage.dispose;
};

export default mount;
