// Colour format hwb: particle colours written as hwb strings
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
              color: { value: ['hwb(200 10% 5%)', 'hwb(260 20% 10%)', 'hwb(330 15% 8%)', 'hwb(45 10% 5%)'] },
            },
          },
          size: { value: { min: 5, max: 12 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 1, outModes: 'bounce' },
        },
      },
    }),
  );
  stage.say("color: 'hwb(h w% b%)'");
  return stage.dispose;
};

export default mount;
