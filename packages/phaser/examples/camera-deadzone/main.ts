// The deadzone: the camera ignores the target until it leaves the box
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private hero!: Phaser.GameObjects.Arc;
    private box!: Phaser.GameObjects.Rectangle;

    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      this.hero = this.add.circle(400, 300, 20, 0xffd166).setStrokeStyle(4, 0xffffff);
      const cam = this.cameras.main;
      cam.startFollow(this.hero, false, 1, 1);
      cam.setDeadzone(300, 200);
      // Screen-fixed outline of the deadzone, updated from camera.deadzone.
      this.box = this.add.rectangle(0, 0, 300, 200).setStrokeStyle(3, 0x9be58a).setScrollFactor(0).setOrigin(0.5);
    }

    override update(time: number) {
      const t = time / 1000;
      // A slow figure-eight: inside the box at first, then dragging the camera along.
      const wide = 150 + (Math.sin(t * 0.3) + 1) * 350;
      this.hero.setPosition(1200 + Math.sin(t) * wide, 900 + Math.sin(t * 2) * wide * 0.4);
      this.box.setPosition(400, 300);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('cameras.main.startFollow(hero); cameras.main.setDeadzone(300, 200)');
  return stage.dispose;
};

export default mount;
