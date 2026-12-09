// Emitters plugin: a drawn emitter that can be dragged
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the box to move the emitter.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 2, outModes: { default: 'destroy' } },
        },
        emitters: {
          position: { x: 50, y: 50 },
          // The area is drawn, so you can see and grab it.
          draw: true,
          draggable: true,
          size: { width: 18, height: 18, mode: 'percent' },
          spawn: { fill: { color: '#1e293b' }, stroke: { color: '#7dd3fc', width: 2 } },
          direction: 'none',
          rate: { quantity: 2, delay: 0.1 },
          particles: { move: { speed: 2, direction: 'none' }, life: { duration: { value: 3 }, count: 1 } },
        },
      },
    }),
  );
  stage.say('emitters.draw + draggable');
  return stage.dispose;
};

export default mount;
