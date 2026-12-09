// Emitters plugin: the click mode 'emitter' creates an emitter at the pointer
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click to place an emitter.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          move: { enable: true, speed: 3, outModes: { default: 'destroy' } },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'emitter' } },
          modes: {
            emitters: {
              // Each click makes an emitter that lives for one second.
              direction: 'none',
              life: { count: 1, duration: 1 },
              rate: { delay: 0.04, quantity: 4 },
              size: { width: 0, height: 0 },
            },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks every 2 seconds.
  let i = 0;
  stage.demo(2000, () => stage.ghost.click(stage.width * (0.2 + 0.2 * (i++ % 4)), stage.height * 0.5));
  stage.say("onClick mode: 'emitter'");
  return stage.dispose;
};

export default mount;
