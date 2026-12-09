// size.value as a range gives every particle its own radius
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 35 : 80 },
      paint: { fill: { enable: true, color: { value: ['#93c5fd', '#c4b5fd'] } } },
      opacity: { value: 0.8 },
      size: { value: { min: 1, max: 12 } },
      move: { enable: true, speed: 0.9 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('size: { value: { min: 1, max: 12 } }');
  return stage.dispose;
};

export default mount;
