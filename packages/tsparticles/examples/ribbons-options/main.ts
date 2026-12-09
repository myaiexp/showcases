// Ribbon count, emitter position and width, and the ribbon shape's own options
import { ribbons } from '@tsparticles/ribbons';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `ribbons-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  const fire = await ribbons.create(canvas, { count: 0 });
  stage.own(await fire({ count: 0 }));
  const drop = (): void =>
    void fire({
      count: 9,
      // The emitter sits on the top edge: positionX is its centre, emitterSize.width its spread.
      positionX: 20 + Math.random() * 60,
      emitterSize: { width: 30, height: 0 },
      colors: ['#e9c46a', '#f4a261', '#e76f51', '#2a9d8f'],
      scalar: stage.preview ? 0.6 : 1,
      // Passed through to particles.shape.options.ribbon.
      ribbonOptions: { waveAmplitude: 0.6, waveFrequency: 2.5, thickness: 0.35 },
    });
  stage.demo(2500, drop);
  stage.button('Drop', drop);

  stage.say('count, positionX, emitterSize, ribbonOptions');
  return stage.dispose;
};

export default mount;
