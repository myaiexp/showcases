// ScaleManager.setGameSize(w, h) under FIT, with the scene laid out from the resize event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SIZES: [number, number][] = [
  [800, 600],
  [480, 640],
  [1000, 400],
  [640, 640],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // A box that is narrower than the first game, so FIT's bars show.
  stage.root.style.width = '70%';

  class Sized extends Phaser.Scene {
    private frame!: Phaser.GameObjects.Graphics;
    private text!: Phaser.GameObjects.Text;
    create() {
      this.frame = this.add.graphics();
      this.text = this.add.text(0, 0, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffd166', align: 'center' }).setOrigin(0.5);
      this.layout(this.scale.width, this.scale.height);
      this.scale.on('resize', (size: Phaser.Structs.Size) => this.layout(size.width, size.height));
    }
    private layout(w: number, h: number) {
      this.frame.clear().fillStyle(0x16202e).fillRect(0, 0, w, h).lineStyle(8, 0x7dd3fc).strokeRect(4, 4, w - 8, h - 8);
      this.frame.lineStyle(3, 0x3d5a80).lineBetween(0, 0, w, h).lineBetween(w, 0, 0, h);
      this.text.setPosition(w / 2, h / 2).setText(`gameSize ${w} x ${h}`);
    }
  }

  const game = stage.own(new Phaser.Game({ ...stage.config, scene: Sized }));
  let i = 0;
  stage.every(2200, () => {
    const [w, h] = SIZES[++i % SIZES.length]!;
    game.scale.setGameSize(w, h);
    stage.say(`game.scale.setGameSize(${w}, ${h})`);
  });
  stage.say('game.scale.setGameSize(800, 600)');
  return stage.dispose;
};

export default mount;
