// Hit areas that differ from the bounding box, shown with the input debug outline
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover each shape: the box corners are outside the hit area.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xff6b6b).fillCircle(80, 80, 80);
      g.generateTexture('disc', 160, 160);
      g.clear().fillStyle(0xffd166).fillTriangle(0, 160, 80, 0, 160, 160);
      g.generateTexture('tri', 160, 160);
      g.clear().fillStyle(0x6fd3ff).fillEllipse(80, 80, 160, 90);
      g.generateTexture('oval', 160, 160);
      g.destroy();

      const defs: [string, Phaser.Types.Input.HitAreaCallback, Phaser.Geom.Circle | Phaser.Geom.Triangle | Phaser.Geom.Ellipse][] = [
        ['disc', Phaser.Geom.Circle.Contains, new Phaser.Geom.Circle(80, 80, 80)],
        ['tri', Phaser.Geom.Triangle.Contains, new Phaser.Geom.Triangle(0, 160, 80, 0, 160, 160)],
        ['oval', Phaser.Geom.Ellipse.Contains, new Phaser.Geom.Ellipse(80, 80, 160, 90)],
      ];
      const status = this.add.text(400, 520, 'pointer outside', { fontFamily: 'monospace', fontSize: '24px', color: '#9aa4b2' }).setOrigin(0.5);
      defs.forEach(([key, contains, shape], i) => {
        const img = this.add.image(150 + i * 250, 290, key).setScale(1.2);
        // The hit area is in the object's local pixel space; the debug outline is drawn around it.
        img.setInteractive(shape, contains);
        this.input.enableDebug(img, 0xffffff);
        img.on('pointerover', () => {
          img.setTint(0xffffff);
          status.setText('inside the ' + key + ' hit area');
        });
        img.on('pointerout', () => {
          img.clearTint();
          status.setText('pointer outside');
        });
      });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let n = 0;
        stage.every(800, () => {
          const x = 150 + (n % 3) * 250;
          // Alternate between the centre and a corner of the bounding box.
          const corner = n++ % 2 === 1;
          ghost.move(corner ? x - 85 : x, corner ? 290 + 85 : 300);
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.setInteractive(new Phaser.Geom.Circle(…), Phaser.Geom.Circle.Contains)');
  return stage.dispose;
};

export default mount;
