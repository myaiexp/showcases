// paint.color is the shared base while fill and stroke override it
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 40 },
      paint: {
        color: { value: '#fde047' },
        fill: { enable: true, color: { value: '#7c3aed' } },
        // No stroke.color: the stroke falls back to paint.color.
        stroke: { width: 3 },
      },
      size: { value: { min: 8, max: 16 } },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('paint: { color, fill: { color }, stroke: { width } }');
  return stage.dispose;
};

export default mount;
