// A spiral drawn by a custom shape drawer, registered on a fresh engine
import type { IShapeDrawData } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

interface SpiralData {
  innerRadius: number;
  lineSpacing: number;
}

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // Registration goes through pluginManager.register; the engine runs the loader when it
  // initialises (the docs' older tsParticles.addShape(name, fn) form is gone in 4.x).
  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(['spiral'], () =>
      Promise.resolve({
        // draw() only traces the path; the engine fills or strokes it with the particle's paint.
        draw({ context, particle, radius }: IShapeDrawData) {
          const data = particle.shapeData as unknown as SpiralData;
          const turns = (radius - data.innerRadius) / data.lineSpacing;
          for (let i = 0; i < turns * 10; i++) {
            const angle = 0.1 * i;
            const r = data.innerRadius + data.lineSpacing * angle;
            context.lineTo(r * Math.cos(angle), r * Math.sin(angle));
          }
        },
      }),
    );
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#0d0b14' },
        particles: {
          number: { value: stage.preview ? 14 : 30 },
          // The shape's own options arrive on each particle as particle.shapeData.
          shape: {
            type: 'spiral',
            options: { spiral: { innerRadius: 1, lineSpacing: 1.2, close: false, fill: false } },
          },
          paint: { stroke: { width: 1.5, color: { value: ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'] } } },
          size: { value: { min: 10, max: stage.preview ? 18 : 30 } },
          rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 15 } },
          move: { enable: true, speed: 0.8, outModes: 'bounce' },
        },
      },
    }),
  );

  stage.say("addShape(['spiral'], drawer) + shape.options.spiral");
  return stage.dispose;
};

export default mount;
