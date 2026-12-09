// Edit container.options at run time and call refresh() to apply it
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Drag a slider: the example writes the number into container.options and refreshes.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#fbbf24' } } },
      size: { value: { min: 2, max: 4 } },
      move: { enable: true, speed: 1 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const setSpeed = async (speed: number): Promise<void> => {
    container.options.particles.move.speed = speed;
    await container.refresh();
    stage.say(`move.speed = ${speed}`);
  };
  stage.slider('speed', { min: 0.5, max: 10, step: 0.5, value: 1, onInput: (v) => void setSpeed(v) });
  const speeds = [1, 6, 2.5, 9];
  let i = 0;
  stage.demo(1800, () => void setSpeed(speeds[i++ % speeds.length] ?? 1));

  stage.say('container.options.particles.move.speed = n; await container.refresh()');
  return stage.dispose;
};

export default mount;
