// Explicit paint options win over the colors a palette imports
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle the override to compare.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    palette: 'nebula',
    particles: {
      number: { value: card ? 40 : 90 },
      size: { value: { min: 6, max: 14 } },
      opacity: { value: { min: 0.3, max: 0.8 } },
      move: { enable: true, speed: 0.8 },
      // Explicit values for paint.fill override the palette's.
      paint: { fill: { enable: true, color: { value: '#f472b6' } } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.toggle('override fill', {
    checked: true,
    onChange: (on) => {
      const paint = on ? { fill: { enable: true, color: { value: '#f472b6' } } } : undefined;
      void container.reset({ ...options, fullScreen: false, particles: { ...options.particles, paint } });
    },
  });
  let on = true;
  stage.demo(3000, () => {
    on = !on;
    const paint = on ? { fill: { enable: true, color: { value: '#f472b6' } } } : undefined;
    void container.reset({ ...options, fullScreen: false, particles: { ...options.particles, paint } });
  });

  stage.say("palette: 'nebula' + paint.fill.color override");
  return stage.dispose;
};

export default mount;
