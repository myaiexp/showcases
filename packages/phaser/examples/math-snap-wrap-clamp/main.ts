// Phaser.Math helpers: Snap.To, Wrap, Clamp, Percent, FromPercent, Linear
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Helpers extends Phaser.Scene {
    private dots: Phaser.GameObjects.Arc[] = [];
    private raw!: Phaser.GameObjects.Arc;
    private bar!: Phaser.GameObjects.Rectangle;
    private text!: Phaser.GameObjects.Text;
    create() {
      const rows = ['raw', 'Snap.To(v, 100)', 'Wrap(v, 200, 500)', 'Clamp(v, 250, 550)'];
      rows.forEach((label, i) => {
        const y = 80 + i * 95;
        this.add.text(60, y - 40, label, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' });
        this.add.rectangle(400, y, 700, 2, 0x2a3a52);
        this.dots.push(this.add.circle(50, y, 16, Phaser.Display.Color.HSVToRGB(i / 4, 0.7, 1).color));
      });
      this.raw = this.dots[0]!;
      // Guides for the Wrap and Clamp ranges.
      this.add.rectangle(350, 270, 300, 20, 0x3d5a80, 0.5);
      this.add.rectangle(400, 365, 300, 20, 0x3d5a80, 0.5);
      this.bar = this.add.rectangle(60, 490, 0, 26, 0x06d6a0).setOrigin(0, 0.5);
      this.add.rectangle(60, 490, 680, 26).setOrigin(0, 0.5).setStrokeStyle(3, 0xffffff, 0.5);
      this.text = this.add.text(400, 525, '', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#ffd166' }).setOrigin(0.5);
    }
    override update(time: number) {
      const v = 50 + ((Math.sin(time / 1700) + 1) / 2) * 700;
      this.dots[0]!.x = v;
      this.dots[1]!.x = Phaser.Math.Snap.To(v, 100, 50);
      // Wrap folds values outside 200..500 back into it, so the dot jumps instead of leaving.
      this.dots[2]!.x = Phaser.Math.Wrap(v, 200, 500);
      this.dots[3]!.x = Phaser.Math.Clamp(v, 250, 550);
      const p = Phaser.Math.Percent(v, 50, 750);
      this.bar.width = 680 * p;
      this.text.setText(`Percent ${p.toFixed(2)}   FromPercent(p, 0, 100) ${Phaser.Math.FromPercent(p, 0, 100).toFixed(0)}   Linear(0, 800, p) ${Phaser.Math.Linear(0, 800, p).toFixed(0)}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Helpers }));
  stage.say('Math.Snap.To / Wrap / Clamp / Percent / FromPercent / Linear on one sweeping value');
  return stage.dispose;
};

export default mount;
