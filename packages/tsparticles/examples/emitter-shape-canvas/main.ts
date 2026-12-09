// Emitter shape canvas: particles appear on the pixels of drawn text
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
          size: { value: 1.5 },
          move: { enable: true, speed: 0.5, direction: 'none', outModes: { default: 'destroy' } },
          life: { duration: { value: 2 }, count: 1 },
        },
        emitters: {
          position: { x: 50, y: 50 },
          rate: { quantity: 8, delay: 0.05 },
          shape: {
            type: 'canvas',
            options: {
              // The text is drawn on a hidden canvas; each opaque pixel is a place to spawn.
              scale: stage.preview ? 1.4 : 2.6,
              pixels: { offset: 4 },
              filter: (pixel: { a: number }) => pixel.a > 0.5,
              text: {
                text: 'emit',
                color: '#ffffff',
                font: { family: 'sans-serif', size: stage.preview ? 30 : 40, weight: '800' },
              },
            },
          },
        },
      },
    }),
  );
  stage.say("shape: { type: 'canvas', options: { text } }");
  return stage.dispose;
};

export default mount;
