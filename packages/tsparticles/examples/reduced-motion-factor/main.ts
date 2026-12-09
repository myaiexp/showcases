// motion.reduce slows the animation for visitors who ask their system for less motion
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  motion: { disable: false, reduce: { value: true, factor: 4 } },
  particles: {
    number: { value: card ? 30 : 60 },
    paint: { fill: { enable: true, color: { value: '#fda4af' } } },
    size: { value: { min: 1, max: 4 } },
    move: { enable: true, speed: 4 },
  },
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.say(
    reduced
      ? 'prefers-reduced-motion: reduce matches, so speed is cut by factor 4'
      : 'motion.reduce is armed; prefers-reduced-motion does not match here, so full speed',
  );

  stage.say('motion: { reduce: { value: true, factor: 4 } }');
  return stage.dispose;
};

export default mount;
