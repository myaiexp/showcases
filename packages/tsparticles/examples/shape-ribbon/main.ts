// Shape ribbon: particles drawn with this shape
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
          number: { value: stage.preview ? 8 : 16 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6', '#fde68a'] } } },
          shape: { type: 'ribbon', options: { ribbon: { count: 6, thickness: 4, angle: 0, drag: 0.05 } } },
          size: { value: { min: 12, max: 18 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: false, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say('ribbon: { count, thickness, drag }');
  return stage.dispose;
};

export default mount;
