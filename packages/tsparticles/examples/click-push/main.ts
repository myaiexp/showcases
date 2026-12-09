// Click mode push: each click adds particles at the pointer
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click anywhere to add particles.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 12, limit: { value: 120, mode: 'delete' } },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 5 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'push' } },
          modes: {
            push: { quantity: 6 },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks at a new spot every 1.4 seconds.
  let i = 0;
  stage.demo(1400, () => {
    const k = i++;
    stage.ghost.click(stage.width * (0.2 + 0.2 * (k % 4)), stage.height * (k % 2 ? 0.65 : 0.35));
  });
  stage.say("onClick mode: 'push', quantity 6");
  return stage.dispose;
};

export default mount;
