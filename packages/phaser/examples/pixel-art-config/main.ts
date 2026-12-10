// Pixel art config: pixelArt: true keeps a scaled-up, rotating sprite crisp
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const INVADER = [
  '..#.....#..',
  '...#...#...',
  '..#######..',
  '.##.###.##.',
  '###########',
  '#.#######.#',
  '#.#.....#.#',
  '...##.##...',
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Pixels extends Phaser.Scene {
    create() {
      // The sprite is drawn pixel by pixel into a canvas texture, 11 x 8.
      const tex = this.textures.createCanvas('invader', 11, 8)!;
      const g = tex.getContext();
      g.fillStyle = '#7dffb0';
      INVADER.forEach((row, y) => [...row].forEach((c, x) => c === '#' && g.fillRect(x, y, 1, 1)));
      tex.refresh();

      const ship = this.add.image(80, 60, 'invader').setScale(7);
      this.tweens.add({ targets: ship, angle: 360, duration: 6000, repeat: -1 });
      // A line drawn two pixels at a time shows the same rule: no soft edges anywhere.
      const wave = this.add.graphics();
      wave.fillStyle(0xffd166, 1);
      for (let x = 0; x < 160; x += 2) wave.fillRect(x, 100 + Math.round(Math.sin(x / 8) * 4), 2, 2);
    }
  }

  // width and height at the top level are the game's own pixels: the stage's FIT scaling enlarges them.
  const game = stage.own(new Phaser.Game({ ...stage.config, width: 160, height: 120, pixelArt: true, scene: Pixels }));
  stage.say(`pixelArt: true -> antialias ${game.config.antialias}, roundPixels ${game.config.roundPixels} (160 x 120 game)`);
  return stage.dispose;
};

export default mount;
