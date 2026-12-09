// particles.shadow adds a blurred canvas shadow behind each particle
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 25 : 50 },
      paint: { fill: { enable: true, color: { value: '#fef08a' } } },
      shadow: { enable: true, blur: 14, color: { value: '#f59e0b' }, offset: { x: 0, y: 0 } },
      size: { value: { min: 3, max: 6 } },
      move: { enable: true, speed: 0.9 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('shadow: { enable, blur: 14, color, offset }');
  return stage.dispose;
};

export default mount;
