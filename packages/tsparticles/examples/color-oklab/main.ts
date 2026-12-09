// Colour format oklab: particle colours written as oklab strings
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
          number: { value: stage.preview ? 36 : 70 },
          // Each particle picks one of these.
          paint: {
            fill: {
              enable: true,
              color: {
                value: [
                  'oklab(0.75 -0.05 -0.1)',
                  'oklab(0.7 0.05 -0.12)',
                  'oklab(0.72 0.15 0.02)',
                  'oklab(0.85 0.02 0.14)',
                ],
              },
            },
          },
          size: { value: { min: 5, max: 12 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 1, outModes: 'bounce' },
        },
      },
    }),
  );
  stage.say("color: 'oklab(L a b)'");
  return stage.dispose;
};

export default mount;
