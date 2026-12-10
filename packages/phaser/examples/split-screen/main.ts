// Split Screen: two cameras follow two racers on one track, and a third camera is the minimap
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const W = 2400;
const H = 1600;

/** A figure-eight track: the point at parameter t (radians). */
function track(t: number): Phaser.Math.Vector2 {
  return new Phaser.Math.Vector2(W / 2 + Math.sin(t) * 980, H / 2 + Math.sin(t * 2) * 560);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Rally extends Phaser.Scene {
    cars: { sprite: Phaser.GameObjects.Image; t: number; speed: number }[] = [];

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 44, 24, 7).fillStyle(0x111111, 0.6).fillRect(28, 4, 9, 16);
      g.generateTexture('car', 44, 24);
      g.destroy();

      // The world: grass, scattered trees and the track, drawn once into one Graphics.
      const world = this.add.graphics();
      world.fillStyle(0x2f6b3a).fillRect(0, 0, W, H);
      const rnd = new Phaser.Math.RandomDataGenerator(['rally']);
      for (let i = 0; i < 260; i++) world.fillStyle(0x1f4f2a).fillCircle(rnd.between(0, W), rnd.between(0, H), rnd.between(10, 30));
      const pts = Array.from({ length: 241 }, (_, i) => track((i / 240) * Math.PI * 2));
      world.lineStyle(150, 0xd9d0b8).strokePoints(pts, true);
      world.lineStyle(120, 0x4a4d55).strokePoints(pts, true);
      world.lineStyle(4, 0xf5f5f5, 0.7).strokePoints(pts, true);

      this.cars = [
        { sprite: this.add.image(0, 0, 'car').setTint(0xff4f6a), t: 0, speed: 0.36 },
        { sprite: this.add.image(0, 0, 'car').setTint(0x4fb8ff), t: -0.25, speed: 0.34 },
      ];

      // Two viewports side by side, each following one car, zoomed in, kept inside the world.
      const left = this.cameras.main.setViewport(0, 0, 398, 600).setZoom(0.9);
      const right = this.cameras.add(402, 0, 398, 600).setZoom(0.9);
      for (const [cam, car] of [[left, this.cars[0]!], [right, this.cars[1]!]] as const) {
        cam.setBounds(0, 0, W, H).startFollow(car.sprite, false, 0.08, 0.08);
      }

      // The minimap: a small viewport zoomed out to show the whole world.
      const mini = this.cameras.add(300, 440, 200, 140).setZoom(200 / W).setBackgroundColor(0x000000);
      mini.centerOn(W / 2, H / 2);
      mini.setAlpha(0.9);

      stage.slider('zoom', { min: 0.4, max: 2, step: 0.05, value: 0.9, onInput: (z) => [left, right].forEach((c) => c.setZoom(z)) });
    }

    override update(_time: number, delta: number) {
      for (const car of this.cars) {
        // Speed wobbles a little so the lead changes hands.
        car.t += (delta / 1000) * car.speed * (1 + Math.sin(car.t * 3 + car.speed * 40) * 0.12);
        const p = track(car.t);
        const ahead = track(car.t + 0.01);
        car.sprite.setPosition(p.x, p.y).setRotation(Phaser.Math.Angle.BetweenPoints(p, ahead));
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Rally }));
  stage.say('cameras.main.setViewport + cameras.add: two startFollow views and a zoomed-out minimap');
  return stage.dispose;
};

export default mount;
