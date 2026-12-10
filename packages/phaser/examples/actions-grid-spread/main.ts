// Phaser.Actions.GridAlign, Spread, SmoothStep, SetScale, SetTint, Shuffle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Grid extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 60, 60, 12);
      g.generateTexture('tile', 60, 60);
      g.destroy();

      const tiles = Array.from({ length: 36 }, () => this.add.image(400, 300, 'tile'));
      Phaser.Actions.GridAlign(tiles, { width: 9, height: 4, cellWidth: 80, cellHeight: 80, x: 120, y: 110 });
      // Spread: tint hue-ish colours by indexing, scale from small to large.
      tiles.forEach((t, i) => t.setTint(Phaser.Display.Color.HSVToRGB(i / 36, 0.7, 1).color));
      const label = this.add.text(400, 520, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ["Spread(tiles, 'scale', 0.3, 1.1)", () => Phaser.Actions.Spread(tiles, 'scale', 0.3, 1.1)],
        ["SmoothStep(tiles, 'alpha', 0.1, 1)", () => Phaser.Actions.SmoothStep(tiles, 'alpha', 0.1, 1)],
        ["Spread(tiles, 'angle', 0, 160)", () => Phaser.Actions.Spread(tiles, 'angle', 0, 160)],
        ['Shuffle(tiles); GridAlign(…)', () => {
          Phaser.Actions.Shuffle(tiles);
          Phaser.Actions.GridAlign(tiles, { width: 9, height: 4, cellWidth: 80, cellHeight: 80, x: 120, y: 110 });
        }],
        ["Spread reset: scale 1, alpha 1, angle 0", () => {
          Phaser.Actions.SetScale(tiles, 1);
          Phaser.Actions.SetAlpha(tiles, 1);
          Phaser.Actions.SetRotation(tiles, 0);
        }],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1600,
        loop: true,
        startAt: 900,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(`Phaser.Actions.${name}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Grid }));
  stage.say('one Actions call changes a whole array: GridAlign, Spread, SmoothStep, Shuffle');
  return stage.dispose;
};

export default mount;
