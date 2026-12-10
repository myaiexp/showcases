// A scratch-off layer: fill a RenderTexture, then erase holes with a brush
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag across the silver layer to scratch it off.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1).fillCircle(40, 40, 36);
      g.generateTexture('brush', 80, 80);
      g.destroy();
      // The picture underneath.
      const under = this.add.graphics();
      under.fillGradientStyle(0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 1).fillRect(80, 60, 640, 480);
      this.add.text(400, 300, 'WINNER', { fontFamily: 'monospace', fontSize: '110px', color: '#0f131a' }).setOrigin(0.5);

      const cover = this.add.renderTexture(400, 300, 640, 480);
      cover.fill(0xb8c0cc);
      cover.render();
      const scratch = (x: number, y: number) => {
        cover.erase('brush', x - 80, y - 60);
        cover.render();
      };
      const erasePath = (x: number, y: number, px: number, py: number) => {
        const n = Math.ceil(Phaser.Math.Distance.Between(x, y, px, py) / 10);
        for (let i = 0; i <= n; i++) scratch(Phaser.Math.Linear(px, x, i / n), Phaser.Math.Linear(py, y, i / n));
      };
      let px = 0;
      let py = 0;
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        px = p.x;
        py = p.y;
      });
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        if (!p.isDown) return;
        erasePath(p.x, p.y, px, py);
        px = p.x;
        py = p.y;
      });

      // Scripted pointer for cards.
      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        stage.play(async () => {
          for (;;) {
            cover.fill(0xb8c0cc);
            cover.render();
            for (let row = 0; row < 5; row++) {
              const y = 120 + row * 85;
              const [a, b] = row % 2 ? [700, 100] : [100, 700];
              await ghost.drag({ x: a, y }, { x: b, y }, 900);
            }
            await stage.wait(900);
          }
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("renderTexture.fill(0xb8c0cc); renderTexture.erase('brush', x, y); render()");
  return stage.dispose;
};

export default mount;
