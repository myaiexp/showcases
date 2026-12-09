// particles.links draws lines between particles that are close enough
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Drag the distance: lines appear once two particles are closer than it.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 35 : 70 },
      paint: { fill: { enable: true, color: { value: '#e2e8f0' } } },
      size: { value: 2.5 },
      move: { enable: true, speed: 1.2, outModes: { default: 'bounce' } },
      links: { enable: true, distance: 130, color: '#93c5fd', opacity: 0.5, width: 1 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.slider('distance', {
    min: 20,
    max: 250,
    step: 10,
    value: 130,
    onInput: (v) => {
      (container.options.particles['links'] as { distance: number }).distance = v;
      void container.refresh();
    },
  });

  stage.say('links: { enable, distance: 130, color, opacity, width }');
  return stage.dispose;
};

export default mount;
