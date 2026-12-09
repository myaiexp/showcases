// A radial gradient with opacity per stop turns particles into soft orbs
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 40 },
      size: { value: { min: 16, max: 34 } },
      move: { enable: true, speed: 0.8, outModes: { default: 'bounce' } },
      gradient: [
        {
          type: 'radial',
          angle: { value: 0 },
          colors: [
            { stop: 0, value: { value: '#fef3c7' }, opacity: 1 },
            { stop: 0.4, value: { value: '#f59e0b' }, opacity: 0.6 },
            { stop: 1, value: { value: '#b45309' }, opacity: 0 },
          ],
        },
      ],
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("gradient: { type: 'radial', colors: [..., { opacity: 0 }] }");
  return stage.dispose;
};

export default mount;
