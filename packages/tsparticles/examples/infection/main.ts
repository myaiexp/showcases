// Infection plugin: particles pass a colour change to the ones they touch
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
          number: { value: stage.preview ? 60 : 120 },
          paint: { fill: { enable: true, color: { value: '#7dd3fc' } } },
          size: { value: 3.5 },
          move: { enable: true, speed: 1.2, outModes: 'bounce' },
        },
        infection: {
          enable: true,
          infections: 2,
          delay: 0.2,
          // After the last stage, particles go back to their own colour.
          cure: true,
          stages: [
            // Stage 0 spreads to neighbours within 20 px at rate 0.4 and lasts 3 s, then moves on to stage 1.
            { color: '#f43f5e', radius: 20, rate: 0.4, duration: 3, infectedStage: 1 },
            { color: '#fde68a', radius: 10, rate: 0.1, duration: 2 },
          ],
        },
      },
    }),
  );
  stage.say("infection: stages with colour, radius, rate");
  return stage.dispose;
};

export default mount;
