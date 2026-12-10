// Stagger origins: from 'first' | 'center' | 'last', and a [min, max] range
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Origins extends Phaser.Scene {
    create() {
      const rows: [string, Phaser.Types.Tweens.StaggerConfig | undefined, number | number[]][] = [
        ["stagger(120, { from: 'first' })", { from: 'first' }, 120],
        ["stagger(120, { from: 'center' })", { from: 'center' }, 120],
        ["stagger(120, { from: 'last' })", { from: 'last' }, 120],
        ['stagger([0, 1000])', undefined, [0, 1000]],
      ];
      rows.forEach(([label, cfg, value], r) => {
        const y = 110 + r * 120;
        this.add.text(400, y - 52, label, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5);
        const bars = Array.from({ length: 12 }, (_, i) => this.add.rectangle(130 + i * 49, y + 10, 36, 60, Phaser.Display.Color.HSVToRGB(r / 4 + i / 80, 0.6, 1).color));
        this.tweens.add({
          targets: bars,
          scaleY: 0.2,
          y: y + 30,
          duration: 500,
          ease: 'quad.inOut',
          yoyo: true,
          repeat: -1,
          repeatDelay: 900,
          delay: this.tweens.stagger(value, cfg),
        });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Origins }));
  stage.say('this.tweens.stagger(value, { from }) and stagger([start, end])');
  return stage.dispose;
};

export default mount;
