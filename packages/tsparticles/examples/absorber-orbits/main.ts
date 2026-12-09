// Absorbers plugin: absorbers.orbits: true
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
          number: { value: stage.preview ? 50 : 110 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 1.5, max: 3.5 } },
          move: { enable: true, speed: 1.2, outModes: 'out' },
          opacity: { value: 0.9 },
        },
        absorbers: {
          position: { x: 50, y: 50 },
          color: '#fde68a',
          opacity: 0.9,
          size: { value: 10, density: 4, limit: 20 },
          orbits: true,
        },
      },
    }),
  );
  stage.say("absorbers.orbits: true");
  return stage.dispose;
};

export default mount;
