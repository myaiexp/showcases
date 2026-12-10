// Scale.RESIZE: the canvas is the parent's size; this.scale.on('resize') re-lays out the scene
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WIDTHS = ['100%', '62%', '38%'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Fluid extends Phaser.Scene {
    private corners: Phaser.GameObjects.Arc[] = [];
    private ring!: Phaser.GameObjects.Arc;
    private text!: Phaser.GameObjects.Text;
    create() {
      this.corners = [0, 1, 2, 3].map((i) => this.add.circle(0, 0, 18, Phaser.Display.Color.HSVToRGB(i / 4, 0.7, 1).color));
      this.ring = this.add.circle(0, 0, 50).setStrokeStyle(6, 0xffd166);
      this.text = this.add.text(0, 0, '', { fontFamily: 'ui-monospace, monospace', fontSize: '32px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      this.layout(this.scale.width, this.scale.height);
      // gameSize is the new size of the game; the camera follows it by itself.
      this.scale.on('resize', (gameSize: Phaser.Structs.Size) => this.layout(gameSize.width, gameSize.height));
    }
    private layout(w: number, h: number) {
      const m = 30;
      this.corners.forEach((c, i) => c.setPosition(i % 2 ? w - m : m, i < 2 ? m : h - m));
      this.ring.setPosition(w / 2, h / 2).setRadius(Math.min(w, h) * 0.3);
      this.text.setPosition(w / 2, h / 2).setText(`${Math.round(w)} x ${Math.round(h)}`);
    }
  }

  stage.own(
    new Phaser.Game({
      ...stage.config,
      scale: { ...stage.config.scale, mode: Phaser.Scale.RESIZE, width: '100%', height: '100%', autoCenter: Phaser.Scale.NO_CENTER, resizeInterval: 100 },
      scene: Fluid,
    }),
  );
  let i = 0;
  stage.say('scale: { mode: Phaser.Scale.RESIZE }: the game is the size of its box');
  stage.every(2200, () => {
    stage.root.style.width = WIDTHS[++i % WIDTHS.length]!;
  });
  return stage.dispose;
};

export default mount;
