// fade() works relative to a colour's own opacity: half transparent fades to half, not to opaque
import { cone, createEffect, drag, fade, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Both fade in over 1 s, then out. The right colour carries its own 50% alpha.' });
  stage.label("'#ff5a5f'", stage.width / 4);
  stage.label("'#ff5a5f80'", (stage.width * 3) / 4);

  function burst(x: number, colorString: string): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.5 },
        schedule: { bursts: [{ count: 8 }] },
        particleInit: {
          position: (c) => ({ x: (c.index % 4 - 1.5) * 34, y: (Math.floor(c.index / 4) - 0.5) * 70, z: 0 }),
          velocity: cone(0, 180, range(0, 0)),
          size: 56,
          color: colorString,
          shape: { type: 'circle' },
          lifetime: 4,
        },
        behaviors: [drag(1), fade(1, 1.5)],
        lighting: null,
      }),
    );
  }
  const fire = (): void => {
    burst(stage.width / 4, '#ff5a5f');
    burst((stage.width * 3) / 4, '#ff5a5f80');
  };
  stage.demo(4400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
