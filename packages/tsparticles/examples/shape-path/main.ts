// Shape path: particles drawn with this shape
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
          number: { value: stage.preview ? 14 : 30 },
          paint: { fill: { enable: true, color: { value: ['#fde68a', '#fbbf24'] } } },
          shape: {
            type: 'path',
            options: {
              path: {
                // A lightning bolt in a unit box: the coordinates are multiplied by the particle's radius.
                half: false,
                segments: [
                  { type: 'move', values: [{ x: 0.2, y: -1 }] },
                  { type: 'line', values: [{ x: -0.6, y: 0.1 }] },
                  { type: 'line', values: [{ x: -0.05, y: 0.1 }] },
                  { type: 'line', values: [{ x: -0.3, y: 1 }] },
                  { type: 'line', values: [{ x: 0.6, y: -0.2 }] },
                  { type: 'line', values: [{ x: 0.05, y: -0.2 }] },
                ],
                close: true,
              },
            },
          },
          size: { value: { min: 10, max: 18 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: true, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say('path: segments of move / line');
  return stage.dispose;
};

export default mount;
