// Colour format lch: particle colours written as lch strings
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
              color: { value: ['lch(70% 60 250)', 'lch(60% 70 300)', 'lch(70% 80 350)', 'lch(80% 70 90)'] },
            },
          },
          size: { value: { min: 5, max: 12 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 1, outModes: 'bounce' },
        },
      },
    }),
  );
  stage.say("color: 'lch(L% c h)'");
  return stage.dispose;
};

export default mount;
