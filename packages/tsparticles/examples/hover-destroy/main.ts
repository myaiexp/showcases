// Hover mode destroy: particles vanish when the pointer reaches them
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Sweep the pointer over the scene.' });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 60 : 140, limit: { value: 140, mode: 'delete' } },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'destroy' } },
          modes: { destroy: { distance: 50 } },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  // Refill when the scene runs empty, so the card keeps showing something.
  stage.every(1000, () => {
    if (container.particles.count < 8) container.particles.push(30);
  });
  stage.say("onHover mode: 'destroy'");
  return stage.dispose;
};

export default mount;
