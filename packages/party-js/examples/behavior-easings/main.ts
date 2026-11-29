// Easings shape fade() and scale(): linear, sineIn, sineOut, sineInOut and your own function
import { createEffect, linear, scale, sineIn, sineInOut, sineOut, type Easing } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const cubicIn: Easing = (t) => t ** 3; // any function from 0..1 to 0..1 is an easing

const EASINGS: [string, Easing][] = [
  ['linear', linear()],
  ['sineIn', sineIn()],
  ['sineOut', sineOut()],
  ['sineInOut', sineInOut()],
  ['t ** 3', cubicIn],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Each circle grows over 1.6 s with its own easing, then shrinks back along the same curve.' });
  const col = stage.width / EASINGS.length;

  EASINGS.forEach(([name, ease], i) => {
    const x = col * (i + 0.5);
    stage.label(name, x);
    stage.demo(600_000, () =>
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x, y: stage.height * 0.5 },
          schedule: { duration: 4.2, loops: Infinity, bursts: [{ count: 1 }] },
          particleInit: {
            size: Math.min(col - 10, 110),
            color: ['#fb7185', '#fbbf24', '#34d399', '#7dd3fc', '#a78bfa'][i]!,
            shape: { type: 'circle' },
            lifetime: 4,
          },
          behaviors: [scale(1.6, 1.6, ease)],
        }),
      ),
    );
  });
  return stage.dispose;
};

export default mount;
