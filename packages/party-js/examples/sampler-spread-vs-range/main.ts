// spread() splits a burst's range into one slice per particle; range() leaves clumps and gaps
import { createEffect, drag, fade, range, spread, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Both fans pick an angle between 50° and 130°. spread() covers it evenly.' });
  const k = stage.height / 360;
  let count = stage.preview ? 14 : 18;
  stage.label('range(50, 130)', stage.width / 4);
  stage.label('spread(90, 40)', (stage.width * 3) / 4);

  function fan(x: number, angle: SamplerFn<number>, color: string): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.85 },
        schedule: { bursts: [{ count }] }, // one burst is one batch, so spread() sees all of it
        particleInit: {
          velocity: (c) => {
            const a = (angle(c) * Math.PI) / 180;
            return { x: Math.cos(a) * 520 * k, y: Math.sin(a) * 520 * k, z: 0 };
          },
          size: 8,
          color,
          shape: { type: 'circle' },
          lifetime: 2.4,
        },
        behaviors: [drag(4), fade(0, 0.8)],
      }),
    );
  }
  const fire = (): void => {
    fan(stage.width / 4, range(50, 130), '#fb7185');
    fan((stage.width * 3) / 4, spread(90, 40), '#34d399');
  };
  stage.demo(2800, fire);
  button(stage, 'Fire again', fire);
  slider(stage, 'Particles', 6, 40, 1, count, (v) => (count = v));
  return stage.dispose;
};

export default mount;
