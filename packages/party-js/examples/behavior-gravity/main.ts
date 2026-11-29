// gravity(strength) adds px/s of downward speed every second; a negative strength rises
import { cone, createEffect, drag, fade, gravity, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const STRENGTHS = [400, 1200, -400];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Same launch, three strengths. The last one pulls up, like bubbles.' });
  const k = stage.height / 360;
  const col = stage.width / 3;

  STRENGTHS.forEach((strength, i) => stage.label(`gravity(${strength})`, col * (i + 0.5)));
  const fire = (): void => {
    STRENGTHS.forEach((strength, i) => {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: col * (i + 0.5), y: stage.height * 0.78 },
          schedule: { bursts: [{ count: 18 }] },
          particleInit: {
            velocity: cone(90, 28, range(260 * k, 420 * k)),
            size: range(6, 10),
            color: ['#fb7185', '#fbbf24', '#7dd3fc'][i]!,
            shape: { type: 'circle' },
            lifetime: 2.4,
          },
          behaviors: [gravity(strength * k), drag(0.4), fade(0, 0.6)],
        }),
      );
    });
  };
  stage.demo(2800, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
