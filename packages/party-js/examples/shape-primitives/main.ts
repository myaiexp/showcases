// The four primitives: square, circle, star and polygon, each as a shape object
import { createEffect, emitFrom, fade, type ParticleShape } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const SHAPES: [string, ParticleShape][] = [
  ['square', { type: 'square' }],
  ['circle', { type: 'circle' }],
  ['star', { type: 'star' }],
  ['polygon', { type: 'polygon', sides: 6 }],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Each shape fills a 1 by 1 box scaled to size, so a circle and a square of size 40 are both 40 px wide.' });
  const col = stage.width / SHAPES.length;

  const fire = (): void => {
    SHAPES.forEach(([, shape], i) => {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: col * (i + 0.5), y: stage.height * 0.5 },
          schedule: { bursts: [{ count: 3 }] },
          particleInit: {
            position: emitFrom({ type: 'rect', width: col * 0.4, height: stage.height * 0.6 }),
            angularVelocity: { x: 0, y: 0, z: 70 },
            size: Math.min(col * 0.55, 48),
            color: ['#fb7185', '#fbbf24', '#34d399', '#7dd3fc'][i]!,
            shape,
            lifetime: 3,
          },
          behaviors: [fade(0.2, 0.8)],
        }),
      );
    });
  };
  SHAPES.forEach(([name], i) => stage.label(name, col * (i + 0.5)));
  stage.demo(3400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
