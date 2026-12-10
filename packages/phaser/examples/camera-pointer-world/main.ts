// Pointer position in screen space versus world space under a moving, zoomed camera
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer and click: markers land at the pointer\'s world position.' });

  class Demo extends Phaser.Scene {
    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      const cam = this.cameras.main.setZoom(0.8);
      const ring = this.add.circle(0, 0, 18).setStrokeStyle(3, 0xffd166);
      const info = this.add.text(10, 10, '', { fontFamily: 'monospace', fontSize: '20px', color: '#fff', backgroundColor: '#000000aa' }).setScrollFactor(0).setDepth(5);

      const place = (x: number, y: number) => this.add.circle(x, y, 10, 0xff6b6b);
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => place(p.worldX, p.worldY));

      // A scripted pointer for cards, clicking as the camera drifts.
      const ghost = stage.preview ? stage.ghost(this.game) : null;
      if (ghost) {
        let n = 0;
        this.time.addEvent({
          delay: 700,
          loop: true,
          callback: () => {
            n++;
            ghost.click(150 + ((n * 173) % 500), 150 + ((n * 97) % 300));
          },
        });
      }

      this.events.on('update', (t: number) => {
        cam.setScroll(200 + Math.sin(t / 2500) * 150, 100 + Math.cos(t / 3100) * 100);
        cam.setZoom(0.8 + Math.sin(t / 4000) * 0.2);
        const p = this.input.activePointer;
        ring.setPosition(p.worldX, p.worldY);
        info.setText(`screen ${Math.round(p.x)}, ${Math.round(p.y)}\n world ${Math.round(p.worldX)}, ${Math.round(p.worldY)}`);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('pointer.worldX / worldY already account for camera scroll, zoom and rotation');
  return stage.dispose;
};

export default mount;
