// Effect shadow: a visual effect drawn with each particle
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
          paint: { fill: { enable: true, color: { value: ['#ffffff'] } } },
          size: { value: { min: 8, max: 16 } },
          move: { enable: true, speed: 1.2, outModes: 'bounce' },
          effect: { type: 'shadow', options: { shadow: { color: '#7dd3fc', blur: 18, offset: { x: 0, y: 0 } } } },
        },
      },
    }),
  );
  stage.say("effect shadow: blur 18, offset");
  return stage.dispose;
};

export default mount;
