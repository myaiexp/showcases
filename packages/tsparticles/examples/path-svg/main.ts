// Path generator svg: particles ride along inline SVG path data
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
        // The curve is drawn around each particle's start, so every particle starts at the centre.
        manualParticles: Array.from({ length: stage.preview ? 60 : 140 }, () => ({ position: { x: 50, y: 50 } })),
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 2.5 },
          move: {
            enable: true,
            speed: 3,
            path: {
              enable: true,
              generator: 'svgPathGenerator',
              options: {
                // Inline path data in a 200x100 box; no file or URL is read.
                path: {
                  data: ['M0,50 C0,0 100,0 100,50 C100,100 200,100 200,50 C200,0 100,0 100,50 C100,100 0,100 0,50 Z'],
                  size: { width: 200, height: 100 },
                },
                scale: stage.preview ? 0.9 : 2,
                // Spread the particles a few pixels around the line.
                width: 8,
                position: { x: 0, y: 0, mode: 'precise' },
              },
            },
          },
        },
        trail: { enable: true, length: 12, fill: { color: '#0b0e14' } },
      },
    }),
  );
  stage.say('svgPathGenerator: path.data (inline)');
  return stage.dispose;
};

export default mount;
