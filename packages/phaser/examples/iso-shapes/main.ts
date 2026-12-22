// Isometric shapes: add.isobox and add.isotriangle with showTop/Left/Right, height and projection
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Iso extends Phaser.Scene {
    create() {
      // A row of boxes whose heights rise and fall like a bar chart.
      const boxes: Phaser.GameObjects.IsoBox[] = [];
      for (let i = 0; i < 6; i++) {
        const box = this.add.isobox(100 + i * 100, 330, 64, 40, 0xffe08a, 0xc9a227, 0x8f7418);
        boxes.push(box);
        this.tweens.add({ targets: box, height: 150 - (i % 3) * 30, duration: 900 + i * 160, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
      const lone = this.add.isobox(200, 120, 64, 60, 0x9be7ff, 0x4ba3c3, 0x2b6f8c);
      const pyramid = this.add.isotriangle(600, 130, 90, 70, false, 0xff9fb2, 0xd1495b, 0x8f2f40);
      const label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#e6e9ef' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['showTop = false', () => (lone.showTop = pyramid.showTop = false)],
        ['showTop = true, showLeft = false', () => {
          lone.showTop = pyramid.showTop = true;
          lone.showLeft = pyramid.showLeft = false;
        }],
        ['showLeft = true, showRight = false', () => {
          lone.showLeft = pyramid.showLeft = true;
          lone.showRight = pyramid.showRight = false;
        }],
        ['all faces, projection 2', () => {
          lone.showRight = pyramid.showRight = true;
          lone.projection = pyramid.projection = 2;
        }],
        ['projection 4 (default)', () => (lone.projection = pyramid.projection = 4)],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1300,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(name);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Iso }));
  stage.say('add.isobox and add.isotriangle: tween height, toggle faces, change projection');
  return stage.dispose;
};

export default mount;
