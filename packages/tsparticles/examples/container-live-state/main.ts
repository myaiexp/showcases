// A caption that reads particles.count and fpsLimit from the running container
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Press Add 10 to push more particles in with container.particles.addParticle().',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    fpsLimit: 60,
    particles: {
      number: { value: card ? 15 : 25 },
      paint: { fill: { enable: true, color: { value: '#34d399' } } },
      move: { enable: true, speed: 2 },
      size: { value: 3 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const read = (): void => stage.say(`particles: ${container.particles.count}, fpsLimit: ${container.fpsLimit}`);
  stage.every(400, read);
  stage.button('Add 10', () => {
    for (let i = 0; i < 10; i++) container.particles.addParticle();
  });
  stage.demo(1500, () => {
    for (let i = 0; i < 3; i++) container.particles.addParticle();
  });

  stage.say('container.particles.count');
  return stage.dispose;
};

export default mount;
