// Effect particles: a visual effect drawn with each particle
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 5 : 8, limit: { value: 120, mode: 'delete' } },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 6, max: 9 } },
          move: { enable: true, speed: 2, outModes: 'bounce' },
          effect: {
            type: 'particles',
            options: {
              particles: {
                // Every 0.2 s each parent drops two children that fade out.
                spawn: {
                  rate: { delay: 0.2, quantity: 2 },
                  particles: {
                    size: { value: 3 },
                    move: { speed: 0.3 },
                    opacity: {
                      value: 0.8,
                      animation: { enable: true, speed: 0.8, startValue: 'max', destroy: 'min', sync: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
  );
  stage.say('effect particles: each particle spawns particles');
  return stage.dispose;
};

export default mount;
