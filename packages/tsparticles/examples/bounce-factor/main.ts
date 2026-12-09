// particles.bounce sets how much speed a particle keeps when it rebounds
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Lower the vertical value for a thud.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 30 },
      paint: { fill: { enable: true, color: { value: '#67e8f9' } } },
      size: { value: { min: 5, max: 9 } },
      bounce: { horizontal: { value: 1 }, vertical: { value: 0.85 } },
      move: {
        enable: true,
        speed: 3,
        gravity: { enable: true, acceleration: 9.81, maxSpeed: 50 },
        outModes: { default: 'bounce', top: 'none' },
      },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  // Throw everything up again with a new vertical bounce value.
  const apply = (v: number): void => {
    const bounce = { horizontal: { value: 1 }, vertical: { value: v } };
    void container
      .reset({ ...options, fullScreen: false, particles: { ...options.particles, bounce } })
      .then(() => stage.say(`bounce.vertical.value: ${v}`));
  };
  stage.slider('vertical.value', { min: 0.3, max: 1, step: 0.05, value: 0.85, onInput: apply });
  const seq = [0.4, 0.95];
  let n = 0;
  stage.demo(3500, () => apply(seq[n++ % seq.length] ?? 0.85));

  stage.say('bounce: { vertical: { value: 0.85 } }');
  return stage.dispose;
};

export default mount;
