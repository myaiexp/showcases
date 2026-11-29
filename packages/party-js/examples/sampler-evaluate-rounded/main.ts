// evaluateSampler() lets your sampler wrap another one: a rounded size, plain or sampled
import { cone, createEffect, drag, evaluateSampler, fade, range, type Sampler, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Accepts a fixed number or any sampler, because evaluateSampler handles both.
const rounded =
  (sampler: Sampler<number>): SamplerFn<number> =>
  (c) =>
    Math.round(evaluateSampler(sampler, c));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Rounded sizes can only take whole values, so far fewer distinct sizes appear.' });
  const k = stage.height / 360;
  stage.label('range(4, 12)', stage.width / 4);
  stage.label('rounded(range(4, 12))', (stage.width * 3) / 4);
  const seen: [Set<number>, Set<number>] = [new Set(), new Set()];

  function burst(x: number, size: SamplerFn<number>, into: Set<number>): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 40 }] },
        particleInit: {
          velocity: cone(0, 180, range(100 * k, 200 * k)),
          size: (c) => {
            const s = size(c);
            into.add(s);
            return s;
          },
          color: '#7dd3fc',
          shape: { type: 'circle' },
          lifetime: 1.8,
        },
        behaviors: [drag(2.2), fade(0, 0.8)],
      }),
    );
  }
  const fire = (): void => {
    seen[0].clear();
    seen[1].clear();
    burst(stage.width / 4, range(4, 12), seen[0]);
    burst((stage.width * 3) / 4, rounded(range(4, 12)), seen[1]);
    stage.say(`distinct sizes: ${seen[0].size} vs ${seen[1].size}`);
  };
  stage.demo(2400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
