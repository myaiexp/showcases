// Emitters plugin: emitters.startCount: 60
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 3, outModes: { default: 'destroy' } },
        },
        emitters: {
          position: { x: 50, y: 50 },
          startCount: 60,
          // After the first burst, a trickle.
          rate: { quantity: 1, delay: 0.3 },
          particles: {
            move: { speed: { min: 1, max: 4 }, direction: 'none' },
            life: { duration: { value: 4 }, count: 1 },
          },
        },
      },
    }),
  );
  // refresh() restarts the container, and with it the opening burst.
  stage.demo(3500, () => void container.refresh());
  stage.say('emitters.startCount: 60');
  return stage.dispose;
};

export default mount;
