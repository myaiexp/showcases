// move.speed as a range with move.random varies each particle's pace
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#fde047' } } },
      size: { value: 3 },
      move: {
        enable: true,
        direction: 'right',
        speed: { min: 0.5, max: 6 },
        random: true,
        straight: true,
        outModes: { default: 'out' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('move: { speed: { min: 0.5, max: 6 }, random: true }');
  return stage.dispose;
};

export default mount;
