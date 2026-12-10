// Two cameras, two viewports, two followed targets
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private p1!: Phaser.GameObjects.Arc;
    private p2!: Phaser.GameObjects.Arc;

    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      this.p1 = this.add.circle(400, 300, 26, 0xff6b6b).setStrokeStyle(4, 0xffffff);
      this.p2 = this.add.circle(1800, 1200, 26, 0x6fd3ff).setStrokeStyle(4, 0xffffff);

      // Camera 1: left half. Camera 2: right half.
      const left = this.cameras.main.setViewport(0, 0, 398, 600).setBounds(0, 0, 2400, 1800);
      const right = this.cameras.add(402, 0, 398, 600).setBounds(0, 0, 2400, 1800);
      left.startFollow(this.p1, true, 0.1, 0.1);
      right.startFollow(this.p2, true, 0.1, 0.1);
      // Camera viewport edges never overlap, so the gap in the middle shows the page background.
    }

    override update(time: number) {
      const t = time / 1000;
      this.p1.setPosition(1000 + Math.cos(t * 0.6) * 800, 800 + Math.sin(t * 0.9) * 600);
      this.p2.setPosition(1400 + Math.cos(t * 0.5 + 2) * 800, 900 + Math.sin(t * 0.7 + 1) * 700);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('main.setViewport(0, 0, 398, 600) and cameras.add(402, 0, 398, 600), each with startFollow');
  return stage.dispose;
};

export default mount;
