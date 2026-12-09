// Colour format oklch: particle colours written as oklch strings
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
                value: ['oklch(0.75 0.14 230)', 'oklch(0.7 0.16 290)', 'oklch(0.72 0.18 350)', 'oklch(0.85 0.15 85)'],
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
  stage.say("color: 'oklch(L c h)'");
  return stage.dispose;
};

export default mount;
