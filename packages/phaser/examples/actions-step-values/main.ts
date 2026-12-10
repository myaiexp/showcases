// Step arguments: SetX(items, value, step), SetScaleY, Rotate(items, value, step), IncAlpha
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Steps extends Phaser.Scene {
    private bars: Phaser.GameObjects.Rectangle[] = [];
    private fades: Phaser.GameObjects.Rectangle[] = [];
    private dir = 1;
    create() {
      this.bars = Array.from({ length: 12 }, (_, i) => this.add.rectangle(0, 0, 40, 40, Phaser.Display.Color.HSVToRGB(i / 12, 0.65, 1).color));
      // value + i * step: x = 80, 142, 204, … and y = 150, 150, …
      Phaser.Actions.SetX(this.bars, 80, 55);
      Phaser.Actions.SetY(this.bars, 150);
      Phaser.Actions.SetScale(this.bars, 0.6, 0.6, 0.12, 0.12);
      this.add.text(400, 70, 'SetX(80, step 55)  SetScale(0.6, 0.6, step 0.12)', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5);

      this.fades = Array.from({ length: 12 }, () => this.add.rectangle(0, 0, 40, 100, 0x7dd3fc));
      Phaser.Actions.SetXY(this.fades, 80, 420, 55, 0);
      Phaser.Actions.SetAlpha(this.fades, 0);
      this.add.text(400, 340, 'IncAlpha(0.01, step 0.002)  ping-pong', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5);
    }
    override update() {
      // Rotate adds to rotation each call; the step makes later bars spin faster.
      Phaser.Actions.Rotate(this.bars, 0.01, 0.004);
      const a = this.fades[0]!.alpha;
      if (a >= 1) this.dir = -1;
      if (a <= 0) this.dir = 1;
      Phaser.Actions.IncAlpha(this.fades, 0.01 * this.dir, 0.002 * this.dir);
      this.fades.forEach((f) => (f.alpha = Phaser.Math.Clamp(f.alpha, 0, 1)));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Steps }));
  stage.say('every Actions setter takes (items, value, step): item i gets value + i * step');
  return stage.dispose;
};

export default mount;
