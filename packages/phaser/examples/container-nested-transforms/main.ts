// Containers inside containers: each level's rotation carries all the levels below it
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const sun = this.add.container(400, 300);
      sun.add(this.add.circle(0, 0, 40, 0xffd166));

      const planets: Phaser.GameObjects.Container[] = [];
      [150, 250].forEach((r, i) => {
        const orbit = this.add.circle(0, 0, r).setStrokeStyle(1, 0x475569);
        sun.add(orbit);
        // The planet container sits at (r, 0): rotating the sun swings it around the middle.
        const planet = this.add.container(r, 0);
        planet.add(this.add.circle(0, 0, 18 + i * 8, [0x6fd3ff, 0x9be58a][i]!));
        const moonOrbit = this.add.container(0, 0);
        const moon = this.add.circle(48 + i * 14, 0, 7, 0xffffff);
        moonOrbit.add(moon);
        planet.add(moonOrbit);
        // Each planet sits in its own rotating holder at the sun.
        const holder = this.add.container(0, 0, [planet]);
        sun.add(holder);
        planets.push(holder);
        this.tweens.add({ targets: holder, rotation: Math.PI * 2, duration: 9000 + i * 7000, repeat: -1 });
        this.tweens.add({ targets: moonOrbit, rotation: Math.PI * 2, duration: 2200 - i * 500, repeat: -1 });
      });
      this.tweens.add({ targets: sun, scale: { from: 1, to: 1.15 }, duration: 3000, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      void planets;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('sun.add(holder.add(planet.add(moonOrbit.add(moon)))): rotation and scale pass down the nesting');
  return stage.dispose;
};

export default mount;
