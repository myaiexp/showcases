// Resting bodies sleep: tinted grey on sleepstart and bright on sleepend
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to fire a heavy ball into the pile and wake it.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 44, 44, 6);
      g.generateTexture('box', 44, 44);
      g.clear().fillStyle(0xffffff).fillCircle(24, 24, 24);
      g.generateTexture('ball', 48, 48);
      g.destroy();

      const count = this.add.text(16, 12, '', { fontFamily: 'monospace', fontSize: '22px', color: '#e6e9ef' });
      const boxes: Phaser.Physics.Matter.Image[] = [];
      for (let i = 0; i < 30; i++) {
        const b = this.matter.add.image(250 + (i % 6) * 50, 100 - Math.floor(i / 6) * 50, 'box');
        b.setTint(0xffd166).setSleepEvents(true, true);
        b.on('sleepstart', () => b.setTint(0x4b5563));
        b.on('sleepend', () => b.setTint(0xffd166));
        boxes.push(b);
      }
      this.events.on('update', () => count.setText('asleep: ' + boxes.filter((b) => (b.body as MatterJS.BodyType).isSleeping).length + ' / ' + boxes.length));

      const shoot = (x: number, y: number) => {
        const ball = this.matter.add.image(40, 520, 'ball', undefined, { shape: { type: 'circle', radius: 24 } }).setTint(0xff6b6b).setDensity(0.02);
        ball.setVelocity((x - 40) / 25, (y - 520) / 25);
        this.time.delayedCall(4000, () => ball.destroy());
      };
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => shoot(p.x, p.y));
      if (stage.preview) stage.every(5500, () => shoot(520, 460));
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 1 }, enableSleeping: true, setBounds: true, debug: false } },
    scene: Demo,
  }));
  stage.say("matter: { enableSleeping: true }; body.setSleepEvents(true, true); on('sleepstart' | 'sleepend')");
  return stage.dispose;
};

export default mount;
