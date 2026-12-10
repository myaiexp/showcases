// Smooth camera follow of a target that drives itself around a large world
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private hero!: Phaser.GameObjects.Arc;

    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      this.hero = this.add.circle(400, 300, 24, 0xffd166).setStrokeStyle(4, 0xffffff);
      const cam = this.cameras.main;
      cam.setBounds(0, 0, 2400, 1800);
      // lerp 0.05 closes 5% of the gap each frame: a soft, lagging follow.
      cam.startFollow(this.hero, true, 0.05, 0.05);
    }

    override update(time: number) {
      const t = time / 1000;
      this.hero.setPosition(1200 + Math.cos(t * 0.5) * 1100, 900 + Math.sin(t * 0.8) * 800);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('cameras.main.setBounds(0, 0, 2400, 1800).startFollow(hero, true, 0.05, 0.05)');
  return stage.dispose;
};

export default mount;
