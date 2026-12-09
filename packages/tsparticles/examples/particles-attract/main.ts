// particles.attract pulls neighbouring particles together into swirling clumps
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: '#fde68a' } } },
      size: { value: 2.5 },
      attract: { enable: true, distance: 200, rotate: { x: 3000, y: 3000 } },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('attract: { enable: true, distance: 200, rotate: { x: 3000, y: 3000 } }');
  return stage.dispose;
};

export default mount;
