// Container.destroy() frees the canvas; a second load() builds a new container
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Destroy removes the canvas; Load builds a new container with new random colours.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles
  let live: { destroy(): void } | undefined;
  const hue = (): string => `hsl(${Math.floor(Math.random() * 360)} 80% 65%)`;

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 36 : 60 },
      paint: { fill: { enable: true, color: { value: hue() } } },
      move: { enable: true, speed: 2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  live = container;
  const load = async (): Promise<void> => {
    if (live) return;
    live = stage.own(
      await tsParticles.load({
        element: stage.root,
        options: {
          ...options,
          fullScreen: false,
          particles: { ...options.particles, paint: { fill: { enable: true, color: { value: hue() } } } },
        },
      }),
    );
    stage.say('load() again: a new container');
  };
  stage.button('Destroy', () => {
    live?.destroy();
    live = undefined;
    stage.say('destroyed: the canvas is gone');
  });
  stage.button('Load again', () => void load());
  // Cards: destroy, wait, load again, forever.
  stage.demo(3600, () => {
    live?.destroy();
    live = undefined;
    stage.after(1200, () => void load());
  });

  stage.say('container.destroy(), then load() again');
  return stage.dispose;
};

export default mount;
