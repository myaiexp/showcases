// Shape infinity: particles drawn with this shape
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
          paint: {
            fill: { enable: false, color: { value: ['#7dd3fc', '#c084fc', '#f472b6', '#fde68a'] } },
            stroke: { width: 2, color: { value: ['#7dd3fc', '#c084fc', '#f472b6', '#fde68a'] } },
          },
          shape: { type: 'infinity' },
          size: { value: { min: 12, max: 24 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: true, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say("shape.type: 'infinity'");
  return stage.dispose;
};

export default mount;
