// A minimap is a second camera: small viewport, zoomed out, same world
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
      for (let i = 0; i < 25; i++) this.add.circle(Phaser.Math.Between(100, 2300), Phaser.Math.Between(100, 1700), 30, 0xff6b6b);
      this.hero = this.add.circle(400, 300, 28, 0xffd166).setStrokeStyle(5, 0xffffff);
      this.cameras.main.setBounds(0, 0, 2400, 1800).startFollow(this.hero, true, 0.1, 0.1);

      // x, y, width, height of the viewport on the canvas; zoom 0.1 shows the whole world in 240x180.
      const mini = this.cameras.add(556, 16, 240, 180).setZoom(0.1).setName('minimap');
      mini.setBackgroundColor('rgba(0, 0, 0, 0.6)');
      mini.centerOn(1200, 900);
      // The frame belongs to the main view only: the minimap camera ignores it.
      mini.ignore(this.add.rectangle(676, 106, 244, 184).setStrokeStyle(3, 0xffffff).setScrollFactor(0));
    }

    override update(time: number) {
      const t = time / 1000;
      this.hero.setPosition(1200 + Math.cos(t * 0.5) * 1000, 900 + Math.sin(t * 0.7) * 700);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("this.cameras.add(556, 16, 240, 180).setZoom(0.1).setName('minimap')");
  return stage.dispose;
};

export default mount;
