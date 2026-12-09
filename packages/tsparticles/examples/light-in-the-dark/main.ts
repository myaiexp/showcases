// Hover mode "light": the pointer is a torch, and every particle casts a long shadow from it
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer: it is the light.' });

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#000000' },
        particles: {
          number: { value: stage.preview ? 14 : 30 },
          // Shadows are cast from a particle's corners, so polygons give crisp ones.
          shape: { type: ['square', 'triangle', 'polygon'], options: { polygon: { sides: 6 } } },
          paint: { fill: { enable: true, color: { value: ['#f4d35e', '#ee964b', '#f95738', '#7cc6fe'] } } },
          size: { value: { min: 6, max: stage.preview ? 11 : 18 } },
          rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 4 } },
          move: { enable: true, speed: 0.6, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'light' } },
          modes: {
            light: {
              // A radial gradient around the pointer lights the canvas...
              area: { radius: stage.preview ? 260 : 520, gradient: { start: '#fff4d6', stop: '#000000' } },
              // ...and each particle throws a band of this colour away from it.
              shadow: { color: '#000000', length: 1600 },
            },
          },
        },
      },
    }),
  );

  if (stage.preview) stage.ghost.wander(0.5);
  stage.say("onHover.mode: 'light' with area.gradient and shadow");
  return stage.dispose;
};

export default mount;
