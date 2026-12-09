// Poisson plugin: particles start on an even blue-noise grid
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
          number: { value: 400 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 3 },
          // Standing still, so the even spacing stays visible.
          move: { enable: false },
        },
        poisson: { enable: true, radius: stage.preview ? 26 : 34, retries: 30 },
      },
    }),
  );
  stage.say("poisson: { radius: 28 }");
  return stage.dispose;
};

export default mount;
