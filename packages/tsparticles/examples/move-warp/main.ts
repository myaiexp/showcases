// move.warp lets particles and their links wrap around the canvas
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#e0f2fe' } } },
      size: { value: 2.5 },
      links: { enable: true, distance: 110, color: '#38bdf8', opacity: 0.5, warp: true },
      move: { enable: true, speed: 1.6, warp: true, outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('move: { warp: true }, links: { warp: true }');
  return stage.dispose;
};

export default mount;
