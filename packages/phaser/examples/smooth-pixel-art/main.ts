// Smooth pixel art: smoothPixelArt keeps blocky pixels with smooth edges (WebGL only)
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

  class Smooth extends Phaser.Scene {
    create() {
      const tex = this.textures.createCanvas('invader', 11, 8)!;
      const g = tex.getContext();
      g.fillStyle = '#ff9bd2';
      INVADER.forEach((row, y) => [...row].forEach((c, x) => c === '#' && g.fillRect(x, y, 1, 1)));
      tex.refresh();

      const ship = this.add.image(80, 60, 'invader').setScale(7);
      this.tweens.add({ targets: ship, angle: 360, duration: 6000, repeat: -1 });
      // Zooming the camera is where plain pixelArt shimmers most; smoothing hides it.
      this.tweens.add({ targets: this.cameras.main, zoom: 1.6, duration: 3000, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  const game = stage.own(new Phaser.Game({ ...stage.config, width: 160, height: 120, smoothPixelArt: true, scene: Smooth }));
  stage.say(`smoothPixelArt: true -> antialias ${game.config.antialias}, pixelArt ${game.config.pixelArt}`);
  return stage.dispose;
};

export default mount;
