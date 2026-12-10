// Phaser.Actions.RandomCircle, RotateAround, RotateAroundDistance and WrapInRectangle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Swarm extends Phaser.Scene {
    private swarm: Phaser.GameObjects.Arc[] = [];
    private ring: Phaser.GameObjects.Arc[] = [];
    private drift: Phaser.GameObjects.Arc[] = [];
    private box = new Phaser.Geom.Rectangle(450, 330, 300, 200);
    create() {
      this.swarm = Array.from({ length: 60 }, (_, i) => this.add.circle(0, 0, 7, Phaser.Display.Color.HSVToRGB(i / 60, 0.6, 1).color));
      Phaser.Actions.RandomCircle(this.swarm, new Phaser.Geom.Circle(220, 170, 110));
      this.add.text(220, 40, 'RotateAround(swarm, point, angle)', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5);

      this.ring = Array.from({ length: 10 }, () => this.add.circle(600, 160, 12, 0xffd166));
      Phaser.Actions.PlaceOnCircle(this.ring, new Phaser.Geom.Circle(600, 160, 90));
      this.add.text(600, 40, 'RotateAroundDistance(…, 90)', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5);

      this.add.rectangle(this.box.centerX, this.box.centerY, this.box.width, this.box.height).setStrokeStyle(3, 0x457b9d);
      this.drift = Array.from({ length: 14 }, () => this.add.circle(0, 0, 9, 0xef476f));
      Phaser.Actions.RandomRectangle(this.drift, this.box);
      this.add.text(this.box.centerX, 300, 'WrapInRectangle(drifters, box)', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5);
      this.add.text(220, 380, 'RandomCircle(swarm, circle)\nthen rotated about (220, 170)', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5, 0);
    }
    override update() {
      Phaser.Actions.RotateAround(this.swarm, { x: 220, y: 170 }, 0.02);
      Phaser.Actions.RotateAroundDistance(this.ring, { x: 600, y: 160 }, -0.03, 90);
      this.drift.forEach((d, i) => {
        d.x += 1.2 + (i % 3);
        d.y += 0.6 * ((i % 4) - 1.5);
      });
      Phaser.Actions.WrapInRectangle(this.drift, this.box, 4);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Swarm }));
  stage.say('Actions.RandomCircle, RotateAround, RotateAroundDistance, WrapInRectangle');
  return stage.dispose;
};

export default mount;
