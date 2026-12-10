// Dynamic lighting in v4: setLighting(true) on an image, a normal map and a point light
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** A 512px slab of 4x4 domes: the colour map and its matching normal map, as data: URLs. */
function slabMaps(): [string, string] {
  const size = 512;
  const cell = 128;
  const make = (): [HTMLCanvasElement, CanvasRenderingContext2D, ImageData] => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d')!;
    return [c, x, x.createImageData(size, size)];
  };
  const [diffuse, dctx, dpx] = make();
  const [normal, nctx, npx] = make();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = ((x % cell) - cell / 2) / (cell / 2 - 6);
      const dy = ((y % cell) - cell / 2) / (cell / 2 - 6);
      const r2 = dx * dx + dy * dy;
      const nz = r2 < 1 ? Math.sqrt(1 - r2) : 1;
      const nx = r2 < 1 ? dx : 0;
      const ny = r2 < 1 ? -dy : 0; // green points up the screen
      npx.data.set([(nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255, 255], i);
      const tone = r2 < 1 ? 200 : 150;
      dpx.data.set([tone, tone - 20, tone - 50, 255], i);
    }
  }
  dctx.putImageData(dpx, 0, 0);
  nctx.putImageData(npx, 0, 0);
  return [diffuse.toDataURL(), normal.toDataURL()];
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the slab to carry the light.' });

  class Demo extends Phaser.Scene {
    preload() {
      // An array of two URLs loads the texture and its normal map together.
      this.load.image('slab', slabMaps());
    }

    create() {
      this.lights.enable();
      this.lights.setAmbientColor(0x2a2a3a);
      this.add.image(400, 300, 'slab').setScale(1.15).setLighting(true);

      const light = this.lights.addLight(400, 300, 380, 0xfff0d0, 2.2);
      const bulb = this.add.circle(400, 300, 8, 0xffffff);
      let manual = false;
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        manual = true;
        light.setPosition(p.x, p.y);
      });
      this.events.on('update', (t: number) => {
        if (!manual) light.setPosition(400 + Math.cos(t / 1100) * 260, 300 + Math.sin(t / 1700) * 190);
        bulb.setPosition(light.x, light.y);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('this.lights.enable(); image.setLighting(true); this.lights.addLight(x, y, radius, color, intensity)');
  return stage.dispose;
};

export default mount;
