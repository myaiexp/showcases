// backgroundMask.cover.draw paints the cover from a callback each frame
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { color: '#0b0e14' },
    backgroundMask: {
      enable: true,
      // destination-out: particles erase the moving cover and show the dark background.
      composite: 'destination-out',
      cover: {
        draw: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
          ctx.fillStyle = `hsl(${(performance.now() * 0.03) % 360}, 80%, 55%)`;
          ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        },
      },
    },
    particles: {
      number: { value: card ? 25 : 45 },
      size: { value: { min: 6, max: 18 } },
      move: { enable: true, speed: 1.6, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('backgroundMask.cover.draw(ctx)');
  return stage.dispose;
};

export default mount;
