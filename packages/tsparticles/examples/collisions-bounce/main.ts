// collisions with mode bounce make particles rebound on contact
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 14 : 24 },
      paint: { fill: { enable: true, color: { value: ['#f87171', '#facc15', '#4ade80', '#60a5fa'] } } },
      size: { value: { min: 12, max: 22 } },
      collisions: { enable: true, mode: 'bounce' },
      move: { enable: true, speed: 2.5, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("collisions: { enable: true, mode: 'bounce' }");
  return stage.dispose;
};

export default mount;
