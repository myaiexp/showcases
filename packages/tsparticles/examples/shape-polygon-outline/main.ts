// Shape polygon: particles drawn with this shape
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
          shape: { type: 'polygon', options: { polygon: { sides: { min: 3, max: 8 } } } },
          size: { value: { min: 10, max: 20 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: true, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say('polygon sides 3-8, stroke only');
  return stage.dispose;
};

export default mount;
