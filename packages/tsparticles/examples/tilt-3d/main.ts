// tilt leans each particle and can animate the lean
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 22 : 40 },
      shape: { type: 'square' },
      paint: { fill: { enable: true, color: { value: ['#c084fc', '#f0abfc', '#67e8f9'] } } },
      size: { value: { min: 9, max: 16 } },
      tilt: {
        enable: true,
        value: { min: 0, max: 360 },
        direction: 'random',
        animation: { enable: true, speed: 30, sync: false },
      },
      move: { enable: true, speed: 0.8 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('tilt: { enable, value: {0..360}, animation: { enable, speed } }');
  return stage.dispose;
};

export default mount;
