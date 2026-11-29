// range() spreads values evenly, normal() piles them up around a mean
import { createEffect, fade, normal, range, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 360,
    hint: 'Each dot gets its x offset from a sampler. Watch where they pile up as they rain down.',
  });
  const k = stage.height / 360;
  const half = stage.width / 4 - 14;
  stage.label('range(-h, h)', stage.width / 4);
  stage.label('normal(0, h / 2.5)', (stage.width * 3) / 4);

  function rain(x: number, offset: SamplerFn<number>, color: string): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: 34 },
        schedule: { rate: 70, loops: Infinity },
        particleInit: {
          position: (c) => ({ x: offset(c), y: 0, z: 0 }),
          velocity: { x: 0, y: -90 * k, z: 0 },
          size: 4,
          color,
          shape: { type: 'circle' },
          lifetime: 3.2,
        },
        behaviors: [fade(0.2, 0.6)],
      }),
    );
  }
  stage.demo(600_000, () => {
    rain(stage.width / 4, range(-half, half), '#7dd3fc');
    rain((stage.width * 3) / 4, normal(0, half / 2.5), '#fbbf24');
  });
  return stage.dispose;
};

export default mount;
