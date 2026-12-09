// particles.groups: named option sets that get particles of their own
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      // The total, shared by the groups and the ungrouped rest.
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: '#94a3b8' } } },
      size: { value: 3 },
      move: { enable: true, speed: 1.2 },
      groups: {
        warm: {
          number: { value: card ? 14 : 28 },
          paint: { fill: { enable: true, color: { value: '#fb923c' } } },
          size: { value: 6 },
          move: { enable: true, speed: 2.4 },
        },
        cool: {
          number: { value: card ? 14 : 28 },
          paint: { fill: { enable: true, color: { value: '#38bdf8' } } },
          size: { value: 4 },
          move: { enable: true, speed: 0.6 },
        },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('groups: { warm: {...}, cool: {...} }');
  return stage.dispose;
};

export default mount;
