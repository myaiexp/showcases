// Hover mode light: the pointer is a lamp and particles cast shadows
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
          number: { value: stage.preview ? 30 : 60 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 6, max: 12 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'light' } },
          modes: {
            light: {
              // The lamp: a gradient from start (centre) to stop (edge) over radius px.
              area: { radius: 180, gradient: { start: { value: '#fde68a55' }, stop: { value: '#00000000' } } },
              // Each particle's shadow points away from the lamp.
              shadow: { color: { value: '#000000' }, length: 120 },
            },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'light'");
  return stage.dispose;
};

export default mount;
