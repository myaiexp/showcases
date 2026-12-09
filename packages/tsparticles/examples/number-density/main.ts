// number.density scales the particle count with the canvas area
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the width: the particle count follows the area.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      // 120 particles for every 400 x 400 px of canvas.
      number: { value: 120, density: { enable: true, width: 400, height: 400 } },
      paint: { fill: { enable: true, color: { value: '#5eead4' } } },
      size: { value: 3 },
      move: { enable: true, speed: 1.2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.every(400, () =>
    stage.say(`${stage.root.clientWidth}x${stage.root.clientHeight}px: ${container.particles.count} particles`),
  );
  stage.slider('width', {
    min: 240,
    max: stage.width,
    step: 10,
    value: stage.width,
    onInput: (w) => {
      stage.root.style.width = `${w}px`;
    },
  });

  stage.say('number: { value: 120, density: { enable, width, height } }');
  return stage.dispose;
};

export default mount;
