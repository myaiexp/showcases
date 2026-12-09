// Effect trail: a visual effect drawn with each particle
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
          number: { value: stage.preview ? 10 : 24 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 6, max: 10 } },
          move: { enable: true, speed: 3, outModes: 'bounce' },
          effect: { type: 'trail', options: { trail: { length: 22, minWidth: 1, maxWidth: 8, fade: true } } },
        },
      },
    }),
  );
  stage.say("effect trail: length 20, fade, widths");
  return stage.dispose;
};

export default mount;
