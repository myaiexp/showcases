// detectRetina scales the canvas backing store by devicePixelRatio
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle it, then compare the canvas pixel size in the caption.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    detectRetina: true,
    particles: {
      number: { value: card ? 25 : 50 },
      paint: { fill: { enable: false }, stroke: { width: 1, color: { value: '#a5f3fc' } } },
      size: { value: { min: 4, max: 10 } },
      move: { enable: true, speed: 1 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const report = (): void => {
    const canvas = stage.root.querySelector('canvas');
    if (canvas)
      stage.say(
        `detectRetina: ${String(container.options.detectRetina)}, canvas ${canvas.width}px for ${canvas.clientWidth}px, ratio ${devicePixelRatio}`,
      );
  };
  stage.toggle('detectRetina', {
    checked: true,
    onChange: (on) => {
      container.options.detectRetina = on;
      void container.refresh().then(report);
    },
  });
  stage.after(500, report);

  stage.say('detectRetina: true');
  return stage.dispose;
};

export default mount;
