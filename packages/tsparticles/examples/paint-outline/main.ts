// paint.stroke draws a ring when fill is turned off
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 25 : 50 },
      paint: { fill: { enable: false }, stroke: { width: 2, color: { value: ['#67e8f9', '#c4b5fd', '#f9a8d4'] } } },
      size: { value: { min: 6, max: 18 } },
      move: { enable: true, speed: 1.2 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('paint: { fill: { enable: false }, stroke: { width, color } }');
  return stage.dispose;
};

export default mount;
