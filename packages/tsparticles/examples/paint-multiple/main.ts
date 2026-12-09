// paint as an array gives each particle one of the listed paint settings
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: [
        { fill: { enable: true, color: { value: '#fb7185' } } },
        { fill: { enable: false }, stroke: { width: 2, color: { value: '#38bdf8' } } },
      ],
      size: { value: { min: 6, max: 14 } },
      move: { enable: true, speed: 1.3 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('paint: [ solid, ring ]');
  return stage.dispose;
};

export default mount;
