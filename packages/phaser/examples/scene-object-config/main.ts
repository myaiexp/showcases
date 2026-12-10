// Scene from a plain object: functions plus an extend block instead of a class
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Extra {
  dots: Phaser.GameObjects.Arc[];
  spin: number;
  place(t: number): void;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  stage.own(
    new Phaser.Game({
      ...stage.config,
      scene: {
        key: 'Plain',
        // Everything in extend becomes a property of the scene itself.
        extend: {
          dots: [],
          spin: 0.0012,
          place(this: Phaser.Scene, t: number) {
            const me = this as Phaser.Scene & Extra;
            me.dots.forEach((d, i) => {
              const a = t * me.spin * (1 + i * 0.15) + i;
              d.setPosition(400 + Math.cos(a) * (60 + i * 22), 300 + Math.sin(a) * (60 + i * 22));
            });
          },
        },
        create(this: Phaser.Scene) {
          const me = this as Phaser.Scene & Extra;
          for (let i = 0; i < 12; i++) {
            me.dots.push(this.add.circle(400, 300, 12, Phaser.Display.Color.HSVToRGB(i / 12, 0.6, 1).color));
          }
        },
        update(this: Phaser.Scene, time: number) {
          (this as Phaser.Scene & Extra).place(time);
        },
      },
    }),
  );
  stage.say('scene: { key, create, update, extend: { dots, spin, place } } with no class');
  return stage.dispose;
};

export default mount;
