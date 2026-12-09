// background.draw paints the canvas every frame, before the particles
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: {
      draw: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
        const { width, height } = ctx.canvas;
        const hue = (performance.now() / 40) % 360;
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, `hsl(${hue} 60% 22%)`);
        g.addColorStop(1, `hsl(${(hue + 80) % 360} 60% 12%)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      },
    },
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#ffffff' } } },
      opacity: { value: 0.7 },
      size: { value: { min: 1, max: 3 } },
      move: { enable: true, speed: 1 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('background.draw(ctx, delta)');
  return stage.dispose;
};

export default mount;
