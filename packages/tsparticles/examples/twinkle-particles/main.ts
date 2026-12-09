// twinkle.particles makes particles flash a color at random moments
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 50 : 100 },
      paint: { fill: { enable: true, color: { value: '#64748b' } } },
      opacity: { value: 0.5 },
      size: { value: { min: 1, max: 3 } },
      // fillColor is the 4.6 name; the docs table calls it color.
      twinkle: { particles: { enable: true, frequency: 0.08, opacity: 1, fillColor: { value: '#fef08a' } } },
      move: { enable: true, speed: 0.3 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('twinkle.particles: { enable, frequency: 0.08, fillColor }');
  return stage.dispose;
};

export default mount;
