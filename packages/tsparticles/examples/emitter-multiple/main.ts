// Emitters plugin: emitters: [ ... ] with a name each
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
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 2, outModes: { default: 'destroy' } },
        },
        emitters: [
          {
            name: 'left',
            position: { x: 0, y: 50 },
            direction: 0,
            rate: { quantity: 2, delay: 0.1 },
            particles: {
              paint: { fill: { color: { value: '#7dd3fc' } } },
              move: { speed: 4, angle: { value: 20, offset: 0 } },
            },
          },
          {
            name: 'right',
            position: { x: 100, y: 50 },
            direction: 180,
            rate: { quantity: 2, delay: 0.1 },
            particles: {
              paint: { fill: { color: { value: '#f472b6' } } },
              move: { speed: 4, angle: { value: 20, offset: 0 } },
            },
          },
          {
            name: 'top',
            position: { x: 50, y: 0 },
            direction: 90,
            rate: { quantity: 1, delay: 0.15 },
            particles: {
              paint: { fill: { color: { value: '#fde68a' } } },
              move: { speed: 3, angle: { value: 20, offset: 0 } },
            },
          },
        ],
      },
    }),
  );
  stage.say('emitters: [ ... ] with a name each');
  return stage.dispose;
};

export default mount;
