// Trail plugin: the canvas fades instead of clearing, leaving trails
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
        trail: { enable: true, length: 40, fill: { color: '#0b0e14' } },
        particles: {
          number: { value: stage.preview ? 18 : 40 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 3 },
          move: { enable: true, speed: 3, outModes: 'bounce', direction: 'none' },
        },
      },
    }),
  );
  stage.say("trail: { length: 40, fill.color }");
  return stage.dispose;
};

export default mount;
