// Painting by stamping a brush texture into a RenderTexture, then calling render()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag on the canvas to paint. The colour changes every stroke.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.15).fillCircle(24, 24, 24);
      g.fillStyle(0xffffff, 0.5).fillCircle(24, 24, 15);
      g.fillStyle(0xffffff, 1).fillCircle(24, 24, 7);
      g.generateTexture('brush', 48, 48);
      g.destroy();
      const canvas = this.add.renderTexture(400, 300, 760, 560);
      canvas.fill(0x172036);
      canvas.render();

      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff];
      let color = 0;
      const dab = (x: number, y: number) => {
        // Position is relative to the RenderTexture's top-left corner.
        canvas.stamp('brush', undefined, x - 20, y - 20, { tint: colors[color % colors.length], scale: 0.9, alpha: 0.8 });
      };
      const stroke = (from: Phaser.Math.Vector2, to: Phaser.Math.Vector2) => {
        const steps = Math.ceil(from.distance(to) / 6);
        for (let i = 0; i <= steps; i++) {
          const p = from.clone().lerp(to, i / steps);
          dab(p.x, p.y);
        }
        canvas.render();
      };

      const last = new Phaser.Math.Vector2();
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        color++;
        last.set(p.x, p.y);
        dab(p.x, p.y);
        canvas.render();
      });
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        if (!p.isDown) return;
        const now = new Phaser.Math.Vector2(p.x, p.y);
        stroke(last, now);
        last.copy(now);
      });

      // Cards (and idle full views) scribble a Lissajous curve on their own.
      if (stage.preview) {
        let t = 0;
        const prev = new Phaser.Math.Vector2(400, 300);
        this.time.addEvent({
          delay: 30,
          loop: true,
          callback: () => {
            t += 0.07;
            color = Math.floor(t / 2);
            const next = new Phaser.Math.Vector2(400 + Math.sin(t * 1.3) * 300, 300 + Math.sin(t * 1.9) * 220);
            stroke(prev, next);
            prev.copy(next);
            if (t > 38) {
              t = 0;
              canvas.fill(0x172036);
              canvas.render();
            }
          },
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("renderTexture.stamp('brush', undefined, x, y, { tint }), then renderTexture.render()");
  return stage.dispose;
};

export default mount;
