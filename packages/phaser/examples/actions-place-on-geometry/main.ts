// Phaser.Actions.PlaceOnCircle / PlaceOnEllipse / PlaceOnLine / PlaceOnRectangle / PlaceOnTriangle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Place extends Phaser.Scene {
    private dots: Phaser.GameObjects.Arc[] = [];
    private mode = 0;
    private label!: Phaser.GameObjects.Text;
    create() {
      this.dots = Array.from({ length: 28 }, (_, i) => this.add.circle(400, 300, 11, Phaser.Display.Color.HSVToRGB(i / 28, 0.7, 1).color));
      this.label = this.add.text(400, 36, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);
      this.time.addEvent({ delay: 2200, loop: true, callback: () => this.mode++ });
    }
    override update(time: number) {
      const t = time / 1000;
      const k = 1 + Math.sin(t * 2) * 0.12;
      const names = ['PlaceOnCircle', 'PlaceOnEllipse', 'PlaceOnLine', 'PlaceOnRectangle', 'PlaceOnTriangle'];
      const m = this.mode % names.length;
      this.label.setText(`Phaser.Actions.${names[m]}(dots, shape)`);
      if (m === 0) Phaser.Actions.PlaceOnCircle(this.dots, new Phaser.Geom.Circle(400, 270, 200 * k), t, t + Math.PI * 2);
      else if (m === 1) Phaser.Actions.PlaceOnEllipse(this.dots, new Phaser.Geom.Ellipse(400, 270, 640 * k, 320), t % (Math.PI * 2));
      else if (m === 2) Phaser.Actions.PlaceOnLine(this.dots, new Phaser.Geom.Line(100, 270 + Math.sin(t) * 150, 700, 270 - Math.sin(t) * 150));
      else if (m === 3) Phaser.Actions.PlaceOnRectangle(this.dots, new Phaser.Geom.Rectangle(150, 100, 500 * k, 330), Math.floor(t * 4) % 28);
      else Phaser.Actions.PlaceOnTriangle(this.dots, new Phaser.Geom.Triangle(400, 70, 690, 460, 110 + Math.sin(t) * 40, 460));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Place }));
  stage.say('Phaser.Actions.PlaceOnCircle(items, circle) and its Ellipse, Line, Rectangle, Triangle siblings');
  return stage.dispose;
};

export default mount;
