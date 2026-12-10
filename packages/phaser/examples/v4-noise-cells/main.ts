// White noise next to two NoiseCell2D modes
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const label = (x: number, y: number, s: string) =>
        this.add.text(x, y, s, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);
      this.add.noise({ noisePower: 1.5 }, 140, 280, 220, 360);
      const sharp = this.add.noisecell2d(
        { noiseCells: [5, 8], noiseMode: 0, noiseColorStart: 0xffd166, noiseColorEnd: 0x7c2d12, noiseIterations: 1 },
        400,
        280,
        220,
        360,
      );
      const soft = this.add.noisecell2d(
        { noiseCells: [5, 8], noiseMode: 2, noiseSmoothing: 0.6, noiseColorStart: 0x9be7ff, noiseColorEnd: 0x172554 },
        660,
        280,
        220,
        360,
      );
      this.events.on('update', (t: number) => {
        sharp.noiseOffset = [t / 3000, 0];
        soft.noiseOffset = [0, t / 3000];
      });
      label(140, 500, 'add.noise');
      label(400, 500, 'noiseMode 0');
      label(660, 500, 'noiseMode 2');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('add.noise() and add.noisecell2d({ noiseMode, noiseCells, noiseColorStart, noiseColorEnd })');
  return stage.dispose;
};

export default mount;
