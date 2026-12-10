// A live minimap: capture() draws shrunken copies of world objects into a self-rendering RenderTexture
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private bugs: Phaser.GameObjects.Arc[] = [];
    private minimap!: Phaser.GameObjects.RenderTexture;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      g.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) g.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) g.lineBetween(0, y, 2400, y);
      this.bugs = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff, 0xffffff].map((c, i) => this.add.circle(0, 0, 26, c).setData('i', i));
      const hero = this.bugs[0]!;
      this.cameras.main.setBounds(0, 0, 2400, 1800).startFollow(hero, true, 0.08, 0.08);

      // 'all': render() runs every frame and the texture draws itself too. preserve keeps the commands.
      this.minimap = this.add.renderTexture(0, 0, 240, 180).setOrigin(0, 0).setScrollFactor(0).setRenderMode('all');
      this.minimap.setPosition(560, 20);
      // The camera frame is a texture stamped into the minimap.
      const f = this.add.graphics();
      f.lineStyle(2, 0xffffff).strokeRect(1, 1, 78, 58);
      f.generateTexture('viewframe', 80, 60);
      f.destroy();
    }

    override update(time: number) {
      this.bugs.forEach((b, i) => {
        const a = time / (1500 + i * 400) + i * 1.3;
        b.setPosition(1200 + Math.cos(a) * (500 + i * 120), 900 + Math.sin(a * 1.2) * (350 + i * 70));
      });
      this.minimap.clear();
      this.minimap.fill(0x000000, 0.65);
      this.bugs.forEach((b) => this.minimap.capture(b, { x: b.x / 10, y: b.y / 10, scale: 0.25, transform: 'local' }));
      // The camera's view as a small frame.
      const v = this.cameras.main.worldView;
      this.minimap.stamp('viewframe', undefined, v.x / 10 + 40, v.y / 10 + 30);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("minimap.setRenderMode('all'); minimap.capture(object, { x, y, scale }) each frame");
  return stage.dispose;
};

export default mount;
