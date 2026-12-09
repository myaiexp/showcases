// fullScreen.enable false keeps the canvas inside its element instead of pinning it to the window
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  // The default is true: the canvas would cover the whole gallery window.
  fullScreen: { enable: false, zIndex: 0 },
  particles: {
    number: { value: card ? 30 : 60 },
    paint: { fill: { enable: true, color: { value: '#38bdf8' } } },
    size: { value: { min: 1, max: 4 } },
    move: { enable: true, speed: 1.5 },
  },
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.after(400, () => {
    const canvas = stage.root.querySelector('canvas');
    if (!canvas) return;
    const s = getComputedStyle(canvas);
    stage.say(`fullScreen.enable false: canvas ${canvas.clientWidth}x${canvas.clientHeight}, position ${s.position}`);
  });

  stage.say('fullScreen: { enable: false }');
  return stage.dispose;
};

export default mount;
