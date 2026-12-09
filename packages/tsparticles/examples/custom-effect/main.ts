// A custom effect drawer that paints a soft halo behind every particle
import type { IShapeDrawData } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // An effect draws before (or after) the particle's shape, in the particle's own space.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addEffect('halo', () =>
      Promise.resolve({
        drawBefore({ context, radius, opacity }: IShapeDrawData) {
          const glow = context.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 4);
          glow.addColorStop(0, `rgba(255, 220, 150, ${(0.45 * opacity).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
          context.save();
          context.fillStyle = glow;
          context.beginPath();
          context.arc(0, 0, radius * 4, 0, Math.PI * 2);
          context.fill();
          context.restore();
          context.beginPath();
        },
      }),
    );
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#0b0705' },
        particles: {
          number: { value: stage.preview ? 18 : 40 },
          // effect.type picks the registered effect by name, like shape.type for shapes.
          effect: { type: 'halo' },
          paint: { fill: { enable: true, color: { value: '#fff1cc' } } },
          size: { value: { min: 2, max: stage.preview ? 4 : 6 } },
          opacity: { value: { min: 0.4, max: 1 }, animation: { enable: true, speed: 0.6 } },
          move: { enable: true, speed: 0.4 },
        },
      },
    }),
  );

  stage.say("addEffect('halo', …) + particles.effect.type");
  return stage.dispose;
};

export default mount;
