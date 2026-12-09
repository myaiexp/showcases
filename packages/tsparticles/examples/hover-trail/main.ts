// Hover mode trail: the pointer leaves a trail of new particles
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
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 3 },
          move: { enable: true, speed: 1 },
          // Particles leave through the edges, so they do not pile up.
          life: { duration: { value: 2 }, count: 1 },
          opacity: {
            value: { min: 0.4, max: 1 },
            animation: { enable: true, speed: 0.6, startValue: 'max', destroy: 'min' },
          },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'trail' } },
          modes: {
            trail: {
              delay: 0.02,
              quantity: 2,
              // Options for the particles the trail creates.
              particles: { size: { value: { min: 2, max: 5 } }, move: { speed: 1.5 } },
            },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'trail'");
  return stage.dispose;
};

export default mount;
