// move.drift pushes every particle along a steady sideways current
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Slide drift from negative (left) to positive (right).' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 35 : 70 },
      paint: { fill: { enable: true, color: { value: '#e2e8f0' } } },
      opacity: { value: { min: 0.4, max: 1 } },
      size: { value: { min: 1, max: 4 } },
      move: { enable: true, direction: 'bottom', speed: 1.5, drift: 1, outModes: { default: 'out' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const use = (v: number): void => {
    container.options.particles.move.drift = v;
    void container.refresh().then(() => stage.say(`move.drift: ${v}`));
  };
  stage.slider('drift', { min: -3, max: 3, step: 0.5, value: 1, onInput: use });

  stage.say('move: { drift: 1 }');
  return stage.dispose;
};

export default mount;
