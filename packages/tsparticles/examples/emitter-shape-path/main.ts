// Emitter shape path: particles spawn inside this shape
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
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 2.5 },
          move: { enable: true, speed: 0.4, direction: 'none', outModes: { default: 'destroy' } },
          life: { duration: { value: 3 }, count: 1 },
          opacity: { value: 0.9 },
        },
        emitters: {
          position: { x: 50, y: 50 },
          size: { width: 70, height: 70, mode: 'percent' },
          rate: { quantity: 4, delay: 0.08 },
          // draw: true paints the shape, so you can see where the particles may appear.
          draw: true,
          spawn: { stroke: { color: '#334155', width: 1 } },
          shape: {
            type: 'path',
            options: {
              // A closed outline of points in percent of the emitter size: an arrow pointing right.
              points: [
                { x: 0, y: 35 },
                { x: 55, y: 35 },
                { x: 55, y: 10 },
                { x: 100, y: 50 },
                { x: 55, y: 90 },
                { x: 55, y: 65 },
                { x: 0, y: 65 },
              ],
            },
          },
        },
      },
    }),
  );
  stage.say('path: { points: [...] }');
  return stage.dispose;
};

export default mount;
