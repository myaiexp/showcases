// Polygon mask plugin: polygon.type: 'inline', move.radius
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
          number: { value: stage.preview ? 70 : 160 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 2 },
          opacity: { value: 0.9 },
          // 'bounce' makes the mask's radius check hold the particles near their spot (other out modes let them drift).
          move: { enable: true, speed: 0.8, direction: 'none', outModes: { default: 'bounce' } },
        },
        polygon: {
          enable: true,
          type: 'inline',
          scale: stage.preview ? 1.3 : 3,
          position: { x: 50, y: 50 },
          data: {
            // An inline SVG outline (a five-point star in a 100x100 box); no file is read.
            path: ['M50 4 L61 38 L97 38 L68 59 L79 94 L50 73 L21 94 L32 59 L3 38 L39 38 Z'],
            size: { width: 100, height: 100 },
          },
          move: { radius: 6, type: 'radius' },
          inline: { arrangement: 'equidistant' },
          draw: { enable: false, stroke: { color: '#334155', width: 1, opacity: 1 } },
        },
      },
    }),
  );
  stage.say("polygon.type: 'inline', move.radius");
  return stage.dispose;
};

export default mount;
