// A barrel filter on the camera, with a grid to show the curvature
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x1a2036).fillRect(0, 0, 800, 600);
      g.lineStyle(2, 0x6fd3ff, 0.9);
      for (let x = 0; x <= 800; x += 50) g.lineBetween(x, 0, x, 600);
      for (let y = 0; y <= 600; y += 50) g.lineBetween(0, y, 800, y);
      g.fillStyle(0xff6b6b).fillCircle(400, 300, 70);

      const barrel = this.cameras.main.filters.internal.addBarrel(1);
      const text = this.add.text(400, 40, '', { fontFamily: 'monospace', fontSize: '26px', color: '#ffffff', backgroundColor: '#000000aa' }).setOrigin(0.5);
      this.tweens.add({ targets: barrel, amount: { from: 0.6, to: 1.6 }, duration: 2600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.events.on('update', () => text.setText('amount ' + barrel.amount.toFixed(2)));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('camera.filters.internal.addBarrel(amount): 1 is neutral');
  return stage.dispose;
};

export default mount;
