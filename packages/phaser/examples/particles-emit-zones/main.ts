// Emit zones: random points inside a circle versus evenly spaced points along an ellipse edge
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.3).fillCircle(8, 8, 8);
      g.fillStyle(0xffffff, 1).fillCircle(8, 8, 4);
      g.generateTexture('dot', 16, 16);
      g.destroy();

      this.add.particles(210, 300, 'dot', {
        frequency: 12,
        lifespan: 1200,
        speed: 8,
        scale: { start: 1.2, end: 0 },
        tint: 0xffd166,
        blendMode: 'ADD',
        emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, 130), quantity: 1 },
      });

      this.add.particles(590, 300, 'dot', {
        frequency: 12,
        lifespan: 1200,
        speed: 8,
        scale: { start: 1.2, end: 0 },
        tint: 0x6fd3ff,
        blendMode: 'ADD',
        // The edge zone walks 64 points around the outline, one per particle.
        emitZone: { type: 'edge', source: new Phaser.Geom.Ellipse(0, 0, 260, 180), quantity: 64, yoyo: false },
      });

      const style = { fontFamily: 'monospace', fontSize: '22px', color: '#9aa4b2' };
      this.add.text(210, 490, "type: 'random'", style).setOrigin(0.5);
      this.add.text(590, 490, "type: 'edge'", style).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("emitZone { type: 'random' } on a Circle and { type: 'edge', quantity: 64 } on an Ellipse");
  return stage.dispose;
};

export default mount;
