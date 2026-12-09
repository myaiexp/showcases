// Motion plugin: respect prefers-reduced-motion with a speed factor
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
          number: { value: stage.preview ? 40 : 90 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          move: { enable: true, speed: 4, outModes: 'out' },
        },
        motion: {
          // Treat the setting as on for this demo: speeds are divided by factor (the system setting is not consulted when value is true).
          reduce: { value: true, factor: 4 },
        },
      },
    }),
  );
  stage.say('motion.reduce: { value: true, factor: 4 }');
  return stage.dispose;
};

export default mount;
