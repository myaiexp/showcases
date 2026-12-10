// A cone light rotated by a tween, with its beam width changing over time
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x8a6a44).fillRoundedRect(0, 0, 64, 64, 6);
      g.lineStyle(4, 0x5c4529).strokeRect(6, 6, 52, 52).lineBetween(6, 6, 58, 58).lineBetween(58, 6, 6, 58);
      g.generateTexture('crate', 64, 64);
      g.clear();
      g.fillStyle(0x4b5563).fillRect(0, 0, 64, 64).lineStyle(2, 0x374151).strokeRect(0, 0, 64, 64);
      g.generateTexture('floor', 64, 64);
      g.destroy();

      this.lights.enable();
      this.lights.setAmbientColor(0x0c0c14);
      this.add.tileSprite(400, 300, 800, 600, 'floor').setLighting(true);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        this.add.image(400 + Math.cos(a) * 250, 300 + Math.sin(a) * 200, 'crate').setLighting(true).setAngle(i * 17);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        this.add.image(400 + Math.cos(a) * 120, 300 + Math.sin(a) * 90, 'crate').setLighting(true).setScale(0.7);
      }

      // Angles are full widths in radians; rotation 0 points right.
      const beam = this.lights.addConeLight(400, 300, 480, 0xffe2a8, 2.5, 0, Phaser.Math.DegToRad(30), Phaser.Math.DegToRad(60));
      this.add.circle(400, 300, 6, 0xffffff);
      this.events.on('update', (t: number) => {
        beam.setConeRotation(t / 1400);
        const width = 25 + 20 * (1 + Math.sin(t / 2200));
        beam.setConeAngles(Phaser.Math.DegToRad(width), Phaser.Math.DegToRad(width + 30));
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('lights.addConeLight(x, y, radius, color, intensity, rotation, innerAngle, outerAngle)');
  return stage.dispose;
};

export default mount;
