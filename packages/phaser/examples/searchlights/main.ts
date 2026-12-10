// Searchlights: cone lights sweep a normal-mapped courtyard while lanterns flicker
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { drawCobbles } from './cobbles.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: you carry a lantern.' });

  class Courtyard extends Phaser.Scene {
    beams: { light: Phaser.GameObjects.Light; base: number; speed: number }[] = [];
    lanterns: Phaser.GameObjects.Light[] = [];
    carried!: Phaser.GameObjects.Light;

    create() {
      // The floor texture gets its normal map as a data source, so lights read the stone edges.
      const { color, normal } = drawCobbles(800, 600);
      this.textures.addCanvas('floor', color)!.setDataSource(normal);

      // Lighting is per scene: enable the manager, then opt objects in with setLighting(true).
      this.lights.enable();
      this.lights.setAmbientColor(0x141820);
      this.add.image(400, 300, 'floor').setLighting(true);

      // Crates and a well to cast the eye around; flat-normal objects are lit too.
      const g = this.add.graphics();
      g.fillStyle(0x8a5a2b).fillRect(0, 0, 56, 56).lineStyle(4, 0x4d3014).strokeRect(2, 2, 52, 52);
      g.lineBetween(4, 4, 52, 52).lineBetween(52, 4, 4, 52);
      g.generateTexture('crate', 56, 56);
      g.clear().fillStyle(0x6c6f78).fillCircle(50, 50, 50).fillStyle(0x0b0d12).fillCircle(50, 50, 34);
      g.generateTexture('well', 100, 100);
      g.destroy();
      for (const [x, y, a] of [[150, 140, 8], [206, 150, -6], [640, 460, 12], [600, 170, 3]] as const) {
        this.add.image(x, y, 'crate').setAngle(a).setLighting(true);
      }
      this.add.image(420, 320, 'well').setLighting(true);

      // Three searchlights from the walls: addConeLight(x, y, radius, rgb, intensity, rotation, inner, outer).
      const deg = Phaser.Math.DegToRad;
      this.beams = [
        { light: this.lights.addConeLight(0, 0, 900, 0xdfe8ff, 2.4, deg(40), deg(14), deg(26)), base: 40, speed: 0.9 },
        { light: this.lights.addConeLight(800, 0, 900, 0xffe2b8, 2.2, deg(140), deg(12), deg(24)), base: 140, speed: 1.3 },
        { light: this.lights.addConeLight(400, 600, 700, 0xc6ffe9, 2.0, deg(-90), deg(16), deg(30)), base: -90, speed: 0.7 },
      ];

      // Lanterns are plain radius lights; their intensity flickers in update().
      this.lanterns = [
        this.lights.addLight(90, 520, 170, 0xff9a3c, 1.6),
        this.lights.addLight(720, 80, 170, 0xff9a3c, 1.6),
      ];

      this.carried = this.lights.addLight(400, 300, 200, 0xffd28a, 0);
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        this.carried.setPosition(p.x, p.y);
        this.carried.intensity = 2;
      });
    }

    override update(time: number) {
      const t = time / 1000;
      for (const b of this.beams) {
        b.light.setConeRotation(Phaser.Math.DegToRad(b.base + Math.sin(t * b.speed) * 38));
      }
      for (const [i, l] of this.lanterns.entries()) {
        l.intensity = 1.4 + Math.sin(t * 13 + i * 2) * 0.15 + Math.sin(t * 29 + i) * 0.1;
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Courtyard }));
  stage.say('lights.addConeLight beams, addLight lanterns, a normal map via setDataSource');
  return stage.dispose;
};

export default mount;
