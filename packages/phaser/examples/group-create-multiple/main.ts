// One group, built with createMultiple and animated through its batch methods
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(16, 16, 16);
      g.fillStyle(0x000000, 0.2).fillCircle(21, 21, 8);
      g.generateTexture('dot', 32, 32);
      g.destroy();
      const group = this.add.group();
      group.createMultiple({
        key: 'dot',
        quantity: 40,
        setScale: { x: 1.2, y: 1.2 },
        setRotation: { value: 0, step: 0.15 },
        gridAlign: { width: 10, height: 4, cellWidth: 70, cellHeight: 70, x: 100, y: 160 },
      });
      const label = this.add.text(400, 40, '', { fontFamily: 'monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['setTint(0xff6b6b)', () => group.setTint(0xff6b6b)],
        ['setAlpha(1, -0.02): alpha steps down the group', () => group.setAlpha(1, -0.02)],
        ['angle(0, 9): each member 9 degrees more', () => group.angle(0, 9)],
        ['incXY(0, 40)', () => group.incXY(0, 40)],
        ['incXY(0, -40)', () => group.incXY(0, -40)],
        ['propertyValueSet(\'scaleX\', 0.6, 0.02): a stepped value', () => { group.propertyValueSet('scaleX', 0.6, 0.02); group.propertyValueSet('scaleY', 0.6, 0.02); }],
        ['setTint(0x6fd3ff)', () => group.setTint(0x6fd3ff)],
        ['setAlpha(1)', () => group.setAlpha(1)],
      ];
      let i = 0;
      const next = () => {
        const [name, run] = steps[i++ % steps.length]!;
        label.setText(name);
        run();
      };
      next();
      stage.every(1300, next);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('group.createMultiple({ key, quantity, gridAlign }); group.angle(0, 9); group.incXY(0, 40)');
  return stage.dispose;
};

export default mount;
