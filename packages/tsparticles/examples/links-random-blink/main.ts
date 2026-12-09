// links.color random with blink gives each line its own flickering color
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 55 },
      paint: { fill: { enable: true, color: { value: '#ffffff' } } },
      size: { value: 2 },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
      links: { enable: true, distance: 130, color: 'random', blink: true, opacity: 0.7, width: 1.5 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("links: { color: 'random', blink: true }");
  return stage.dispose;
};

export default mount;
