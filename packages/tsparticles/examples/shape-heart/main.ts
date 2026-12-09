// Shape heart: particles drawn with this shape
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
          paint: { fill: { enable: true, color: { value: ['#f472b6', '#fb7185', '#f43f5e'] } } },
          shape: { type: 'heart' },
          size: { value: { min: 10, max: 20 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: false, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say("shape.type: 'heart'");
  return stage.dispose;
};

export default mount;
