// Four Gradient objects, one per shapeMode
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const label = (x: number, y: number, s: string) =>
        this.add.text(x, y, s, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);
      const bands = [
        { colorStart: 0x1b2a5c, colorEnd: 0x6fd3ff, size: 0.5 },
        { colorStart: 0x6fd3ff, colorEnd: 0xffd166, size: 0.5 },
      ];
      const modes: [number, string, Record<string, unknown>][] = [
        [0, 'LINEAR', { shape: { x: 1, y: 1 } }],
        [1, 'BILINEAR', { start: { x: 0.5, y: 0 }, shape: { x: 0, y: 0.5 } }],
        [2, 'RADIAL', { start: { x: 0.5, y: 0.5 }, shape: { x: 0.5, y: 0 } }],
        [3, 'CONIC_SYMMETRIC', { start: { x: 0.5, y: 0.5 }, shape: { x: 0, y: -1 } }],
      ];
      modes.forEach(([shapeMode, name, extra], i) => {
        const x = 200 + (i % 2) * 400;
        const y = 160 + Math.floor(i / 2) * 290;
        this.add.gradient({ bands, shapeMode, dither: true, ...extra }, x, y, 240, 200);
        label(x, y + 125, name);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('this.add.gradient({ bands, shapeMode: 0 | 1 | 2 | 3, start, shape }, x, y, w, h)');
  return stage.dispose;
};

export default mount;
