// Effect bubble: a visual effect drawn with each particle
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
          number: { value: stage.preview ? 14 : 30 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 12, max: 24 } },
          move: { enable: true, speed: 1.2, outModes: 'bounce' },
          effect: { type: 'bubble' },
        },
      },
    }),
  );
  stage.say("effect.type: 'bubble'");
  return stage.dispose;
};

export default mount;
