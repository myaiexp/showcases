// Container methods play(), pause() and refresh() driven from buttons
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Pause freezes the canvas; Refresh stops and restarts, which scatters new particles.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 70 },
      paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#f9a8d4'] } } },
      move: { enable: true, speed: 2.5 },
      size: { value: { min: 2, max: 5 } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const status = (): void => stage.say(`animationStatus: ${container.animationStatus}`);
  stage.button('Play', () => {
    container.play();
    status();
  });
  stage.button('Pause', () => {
    container.pause();
    status();
  });
  stage.button('Refresh', () => {
    void container.refresh().then(status);
  });
  // Cards have no buttons: pause and play on a loop so the methods are visible.
  stage.demo(2400, () => {
    if (container.animationStatus) container.pause();
    else container.play();
  });

  stage.say('container.play() / pause() / refresh()');
  return stage.dispose;
};

export default mount;
