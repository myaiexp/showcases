// The smallest useful tsParticles.load: a number of dots that drift
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // Everything not named here keeps its default: white circles, random direction.
    particles: {
      number: { value: card ? 40 : 80 },
      move: { enable: true, speed: 2 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('load({ element, options: { particles: { number, move } } })');
  return stage.dispose;
};

export default mount;
