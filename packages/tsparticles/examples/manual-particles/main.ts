// manualParticles puts particles at percentage positions with their own options
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles
  // Eight small particles on a ring around one big one in the middle.
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return {
      position: { x: 50 + Math.cos(a) * 28, y: 50 + Math.sin(a) * (card ? 34 : 30) },
      options: { paint: { fill: { enable: true, color: { value: `hsl(${i * 45} 80% 65%)` } } }, size: { value: 8 } },
    };
  });

  const options: ISourceOptions = {
    // number.value 0: only the hand-placed particles exist.
    particles: { number: { value: 0 }, move: { enable: false } },
    manualParticles: [
      {
        position: { x: 50, y: 50 },
        options: { paint: { fill: { enable: true, color: { value: '#ffffff' } } }, size: { value: card ? 16 : 26 } },
      },
      ...ring,
    ],
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('manualParticles: [{ position, options }]');
  return stage.dispose;
};

export default mount;
