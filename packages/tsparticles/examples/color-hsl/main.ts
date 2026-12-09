// Colour format hsl: particle colours written as hsl strings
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
              color: { value: ['hsl(200, 90%, 60%)', 'hsl(260, 80%, 70%)', 'hsl(330, 85%, 65%)', 'hsl(45, 95%, 60%)'] },
            },
          },
          size: { value: { min: 5, max: 12 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 1, outModes: 'bounce' },
        },
      },
    }),
  );
  stage.say("color: 'hsl(h, s%, l%)'");
  return stage.dispose;
};

export default mount;
