// pauseOnOutsideViewport pauses the loop while the canvas is scrolled out of view
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Scroll the page so the scene leaves the window, then return: the status flips.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The default in 4.6 is already true; it is written out here for the example.
    pauseOnOutsideViewport: true,
    particles: {
      number: { value: card ? 25 : 50 },
      paint: { fill: { enable: true, color: { value: '#86efac' } } },
      size: { value: { min: 1, max: 4 } },
      move: { enable: true, speed: 2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.every(300, () => stage.say(`pauseOnOutsideViewport: true, animating: ${container.animationStatus}`));

  stage.say('pauseOnOutsideViewport: true');
  return stage.dispose;
};

export default mount;
