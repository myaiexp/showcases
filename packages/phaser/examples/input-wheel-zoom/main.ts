// Wheel events zoom the camera; the card zooms on a timer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll the mouse wheel over the game to zoom.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x16213a).fillRect(0, 0, 800, 600);
      g.lineStyle(1, 0x2b3a67);
      for (let x = 0; x <= 800; x += 40) g.lineBetween(x, 0, x, 600);
      for (let y = 0; y <= 600; y += 40) g.lineBetween(0, y, 800, y);
      for (let i = 0; i < 60; i++) {
        this.add.circle(Phaser.Math.Between(20, 780), Phaser.Math.Between(20, 580), Phaser.Math.Between(3, 14), Phaser.Display.Color.HSLToColor(Math.random(), 0.7, 0.6).color);
      }
      const label = this.add.text(10, 10, '', { fontFamily: 'monospace', fontSize: '22px', color: '#fff', backgroundColor: '#000000aa' }).setScrollFactor(0);

      const cam = this.cameras.main;
      const zoomBy = (deltaY: number) => cam.setZoom(Phaser.Math.Clamp(cam.zoom * (deltaY > 0 ? 0.9 : 1.1), 0.5, 5));
      this.input.on('wheel', (_p: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => zoomBy(dy));

      this.events.on('update', () => label.setText('zoom ' + cam.zoom.toFixed(2)));
      if (stage.preview) {
        let t = 0;
        stage.every(70, () => zoomBy(Math.sin((t += 0.08)) > 0 ? -1 : 1));
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("this.input.on('wheel', (pointer, over, dx, dy) => camera.setZoom(…))");
  return stage.dispose;
};

export default mount;
