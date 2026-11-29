// Migrating from v2: a relative module becomes a behavior with init and update
import { cone, createEffect, gravity, measureTarget, pick, range } from 'party-js';
import type { Behavior, Particle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// v2: .drive("size").by((t) => 1 - t).through("relativeLifetime").relative()
// v3: remember the starting size when the particle spawns, then scale it by 1 - age / lifetime.
const shrink = (): Behavior => {
  const startSize = new WeakMap<Particle, number>();
  return {
    init: (particle) => startSize.set(particle, particle.size),
    update: (particle) => {
      particle.size = startSize.get(particle)! * (1 - particle.age / particle.lifetime);
    },
  };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every dot shrinks to nothing by the end of its own life, relative to the size it started with.' });
  const fire = stage.button('Fire');
  const k = stage.height / 420;

  fire.addEventListener('click', () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(fire, stage.canvas).origin,
        schedule: { bursts: [{ count: 40 }] },
        particleInit: {
          velocity: cone(90, 60, range(250 * k, 600 * k)),
          size: range(8, 40), // different starting sizes: shrink() keeps them proportional
          color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
          shape: { type: 'circle' },
          lifetime: range(1.5, 2.5),
        },
        behaviors: [gravity(300 * k), shrink()],
        lighting: null,
      }),
    );
  });

  stage.demo(2300, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
