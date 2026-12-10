// Per-object data: setData / getData / incData / toggleData and the object's own changedata-hp event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Hp extends Phaser.Scene {
    create() {
      const bars: Phaser.GameObjects.Rectangle[] = [];
      const foes = Array.from({ length: 4 }, (_, i) => {
        const x = 130 + i * 180;
        const foe = this.add.circle(x, 250, 50, Phaser.Display.Color.HSVToRGB(i / 4, 0.6, 1).color);
        const bar = this.add.rectangle(x - 60, 350, 120, 16, 0x06d6a0).setOrigin(0, 0.5);
        bars.push(bar);
        this.add.rectangle(x - 60, 350, 120, 16).setOrigin(0, 0.5).setStrokeStyle(2, 0xffffff, 0.5);
        const label = this.add.text(x, 395, '', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);

        // The data events fire on the game object itself.
        foe.on('changedata-hp', (_obj: Phaser.GameObjects.GameObject, value: number) => {
          bar.width = 120 * Math.max(0, value / 100);
          label.setText(`hp ${Math.max(0, value)}${foe.getData('dead') ? ' (dead)' : ''}`);
          this.tweens.add({ targets: foe, scale: { from: 1.25, to: 1 }, duration: 200 });
          if (value <= 0 && !foe.getData('dead')) {
            foe.toggleData('dead');
            foe.setFillStyle(0x3a4256);
            label.setText('hp 0 (dead)');
          }
        });
        foe.setData({ hp: 100, dead: false, name: `foe-${i}` });
        label.setText('hp 100');
        return foe;
      });

      this.add.text(400, 60, "foe.setData({ hp: 100 }); foe.incData('hp', -15)", { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0.5);
      this.time.addEvent({
        delay: 450,
        loop: true,
        callback: () => {
          const alive = foes.filter((f) => !f.getData('dead'));
          if (alive.length === 0) {
            // Everyone is down: set the data again to revive them.
            foes.forEach((f, i) => {
              f.setFillStyle(Phaser.Display.Color.HSVToRGB(i / 4, 0.6, 1).color);
              f.setData('dead', false);
              f.setData('hp', 100);
            });
            return;
          }
          Phaser.Utils.Array.GetRandom(alive).incData('hp', -Phaser.Math.Between(10, 30));
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Hp }));
  stage.say('gameObject.setData / incData / toggleData; gameObject.on("changedata-hp")');
  return stage.dispose;
};

export default mount;
