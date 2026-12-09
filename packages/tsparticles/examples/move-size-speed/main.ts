// move.size ties a particle's speed to its radius
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#a7f3d0' } } },
      size: { value: { min: 1, max: 10 } },
      move: { enable: true, direction: 'right', speed: 3, size: true, straight: true, outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('move: { size: true }');
  return stage.dispose;
};

export default mount;
