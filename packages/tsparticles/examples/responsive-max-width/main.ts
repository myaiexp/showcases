// responsive entries override options when the canvas is narrower than maxWidth
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Drag the width slider below 400 px and the few big particles become many small ones.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: 12 },
      paint: { fill: { enable: true, color: { value: '#c084fc' } } },
      size: { value: 12 },
      move: { enable: true, speed: 1.5, outModes: { default: 'bounce' } },
    },
    responsive: [
      // Applies while the canvas is at most 400px wide (mode 'canvas').
      {
        maxWidth: 400,
        mode: 'canvas',
        options: {
          particles: { number: { value: 60 }, size: { value: 3 }, paint: { fill: { color: { value: '#fbbf24' } } } },
        },
      },
    ],
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const note = (): void => stage.say(`canvas ${stage.root.clientWidth}px wide: ${container.particles.count} particles`);
  stage.every(500, note);
  stage.slider('width', {
    min: 240,
    max: stage.width,
    step: 10,
    value: stage.width,
    onInput: (w) => {
      stage.root.style.width = `${w}px`;
    },
  });
  // Cards are 280px, under maxWidth, so they show the rule already.

  stage.say('responsive: [{ maxWidth: 400, options }]');
  return stage.dispose;
};

export default mount;
