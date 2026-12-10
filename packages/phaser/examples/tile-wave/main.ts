// Tile Wave: one tween with a grid stagger sends a ripple of colour out from the clicked tile
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLS = 20;
const ROWS = 15;
const SIZE = 40;
const PALETTE = [0x34e0ff, 0xff3fa4, 0xffd166, 0x7cf29a, 0x9b7bff];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click any tile to start a wave from it.' });

  class Wave extends Phaser.Scene {
    tiles: Phaser.GameObjects.Image[] = [];
    color = 0;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 32, 32, 8);
      g.generateTexture('tile', 32, 32);
      g.destroy();

      // The tiles are in row order, which is what the stagger's grid option expects.
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const tile = this.add.image(20 + c * SIZE, 20 + r * SIZE, 'tile').setTint(0x1f2a44);
          tile.setInteractive().on('pointerdown', () => this.wave(r * COLS + c));
          this.tiles.push(tile);
        }
      }

      // Cards have no pointer, so a ghost clicks a random tile every few seconds.
      const ghost = stage.preview ? stage.ghost(this.game) : null;
      this.time.addEvent({
        delay: 2600,
        startAt: 2400,
        loop: true,
        callback: () => {
          const i = Phaser.Math.Between(0, this.tiles.length - 1);
          if (ghost) ghost.click(this.tiles[i]!.x, this.tiles[i]!.y);
          else this.wave(i);
        },
      });
    }

    wave(from: number) {
      const color = PALETTE[this.color++ % PALETTE.length]!;
      this.tweens.add({
        targets: this.tiles,
        scale: 1.5,
        angle: 90,
        duration: 260,
        yoyo: true,
        ease: 'quad.out',
        // Each tile waits in proportion to its grid distance from the clicked one.
        delay: this.tweens.stagger(55, { grid: [COLS, ROWS], from }),
        // At the top of its bounce, each tile takes the new colour.
        onYoyo: (_tween, target: Phaser.GameObjects.Image) => target.setTint(color),
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Wave }));
  stage.say('tweens.add over 300 tiles with delay: tweens.stagger(55, { grid, from })');
  return stage.dispose;
};

export default mount;
