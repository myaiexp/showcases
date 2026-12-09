// move.angle fans the starting direction out around the chosen heading
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: '#f9a8d4' } } },
      size: { value: 3 },
      move: {
        enable: true,
        direction: 'top',
        angle: { value: 40, offset: 0 },
        speed: 3,
        straight: true,
        outModes: { default: 'out' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("move: { direction: 'top', angle: { value: 40, offset: 0 } }");
  return stage.dispose;
};

export default mount;
