// Easing curves: the ease property, one ball per easing name
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const EASES = ['Linear', 'Quad.easeIn', 'Cubic.easeOut', 'Sine.easeInOut', 'Expo.easeOut', 'Back.easeOut', 'Bounce.easeOut', 'Elastic.easeOut'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Easing extends Phaser.Scene {
    create() {
      EASES.forEach((ease, i) => {
        const y = 50 + i * 64;
        this.add.text(30, y, ease, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0, 0.5);
        this.add.rectangle(450, y, 300, 2, 0x2a3a52);
        const ball = this.add.circle(300, y, 22, Phaser.Display.Color.HSVToRGB(i / EASES.length, 0.7, 1).color);
        this.tweens.add({ targets: ball, x: 760, duration: 1800, ease, yoyo: true, hold: 200, repeat: -1, repeatDelay: 300 });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Easing }));
  stage.say('tweens.add({ x, duration, ease: "Back.easeOut" | "Bounce.easeOut" | … })');
  return stage.dispose;
};

export default mount;
