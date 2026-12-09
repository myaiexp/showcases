// Hover mode particle: a particle of your own follows the pointer
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer over the scene.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 40 : 90 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: ['particle', 'repulse'] } },
          modes: {
            particle: {
              // The cursor particle: a big yellow star that does not move by itself.
              options: {
                shape: { type: 'star', options: { star: { sides: 5 } } },
                size: { value: 14 },
                paint: { fill: { enable: true, color: { value: '#fde68a' } } },
                opacity: { value: 1 },
              },
              replaceCursor: false,
              pauseOnStop: false,
            },
            repulse: { distance: 90, speed: 0.6 },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'particle'");
  return stage.dispose;
};

export default mount;
