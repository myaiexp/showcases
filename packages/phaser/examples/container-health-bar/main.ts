// A composite widget: one container for several parts, made interactive as a unit
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the creature to hit it; hover to show its bar.' });

  class Demo extends Phaser.Scene {
    create() {
      const makeUnit = (x: number, y: number, color: number) => {
        const body = this.add.circle(0, 0, 36, color);
        const frame = this.add.rectangle(0, -58, 84, 14, 0x000000, 0.7).setStrokeStyle(2, 0xffffff);
        const bar = this.add.rectangle(-40, -58, 80, 10, 0x9be58a).setOrigin(0, 0.5).setName('bar');
        const text = this.add.text(0, -80, '100', { fontFamily: 'monospace', fontSize: '16px', color: '#fff' }).setOrigin(0.5).setName('text');
        const unit = this.add.container(x, y, [body, frame, bar, text]);
        // A container needs an explicit size before it can take input.
        unit.setSize(90, 110).setInteractive({ useHandCursor: true });
        unit.setData('hp', 100);
        unit.on('pointerover', () => unit.setScale(1.08));
        unit.on('pointerout', () => unit.setScale(1));
        unit.on('pointerdown', () => hit(unit));
        this.tweens.add({ targets: unit, y: y - 18, duration: 900 + x, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        return unit;
      };
      const hit = (unit: Phaser.GameObjects.Container) => {
        const hp = Math.max(0, (unit.getData('hp') as number) - 22);
        unit.setData('hp', hp);
        const bar = unit.getByName('bar') as Phaser.GameObjects.Rectangle;
        (unit.getByName('text') as Phaser.GameObjects.Text).setText(String(hp));
        this.tweens.add({ targets: bar, scaleX: hp / 100, duration: 250 });
        bar.setFillStyle(hp > 50 ? 0x9be58a : hp > 25 ? 0xffd166 : 0xff6b6b);
        this.cameras.main.shake(80, 0.004);
        if (hp === 0) this.time.delayedCall(500, () => { unit.setData('hp', 100); bar.setScale(1, 1).setFillStyle(0x9be58a); (unit.getByName('text') as Phaser.GameObjects.Text).setText('100'); });
      };
      const units = [makeUnit(170, 340, 0xff6b6b), makeUnit(400, 340, 0x6fd3ff), makeUnit(630, 340, 0xc08bff)];

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let n = 0;
        stage.every(700, () => {
          const u = units[n++ % 3]!;
          ghost.click(u.x, 340);
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('container.setSize(90, 110).setInteractive(); container.getByName(\'bar\')');
  return stage.dispose;
};

export default mount;
