// links.triangles fills the triangle formed by three mutually linked particles
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 22 : 45 },
      paint: { fill: { enable: true, color: { value: '#c7d2fe' } } },
      size: { value: 2 },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
      links: {
        enable: true,
        distance: 110,
        color: '#6366f1',
        opacity: 0.6,
        width: 1,
        triangles: { enable: true, color: '#6366f1', opacity: 0.06 },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('links.triangles: { enable, color, opacity: 0.06 }');
  return stage.dispose;
};

export default mount;
