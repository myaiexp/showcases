// A HUD camera: world objects are ignored by it, HUD objects are ignored by the world camera
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const world = this.add.container(0, 0);
      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff];
      for (let i = 0; i < 40; i++) {
        const a = i * 2.4;
        world.add(this.add.rectangle(400 + Math.cos(a) * i * 9, 300 + Math.sin(a) * i * 7, 40, 40, colors[i % 5]).setAngle(i * 12));
      }

      const hud = this.add.container(0, 0, [
        this.add.rectangle(400, 36, 360, 52, 0x000000, 0.6).setStrokeStyle(2, 0xffffff),
        this.add.text(400, 36, 'HUD: always upright', { fontFamily: 'monospace', fontSize: '24px', color: '#ffffff' }).setOrigin(0.5),
      ]);

      const hudCam = this.cameras.add(0, 0, 800, 600).setName('hud');
      hudCam.ignore(world);
      this.cameras.main.ignore(hud);

      const cam = this.cameras.main;
      const loop = () => {
        cam.zoomTo(1.8, 1800, 'Sine.easeInOut');
        cam.rotateTo(0.6, false, 1800, 'Sine.easeInOut', true, (_c: unknown, p: number) => {
          if (p === 1) {
            cam.zoomTo(0.8, 1800, 'Sine.easeInOut');
            cam.rotateTo(-0.5, false, 1800, 'Sine.easeInOut', true, (_c2: unknown, p2: number) => {
              if (p2 === 1) loop();
            });
          }
        });
      };
      loop();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('hudCam.ignore(world); cameras.main.ignore(hud): two cameras, two object sets');
  return stage.dispose;
};

export default mount;
