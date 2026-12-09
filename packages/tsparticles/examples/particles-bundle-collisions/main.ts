// collisions: true in the particles bundle turns the dots into bouncing balls
import { particles } from '@tsparticles/particles';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `particles-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  stage.own(
    await particles.create(canvas, {
      count: stage.preview ? 18 : 40,
      radius: { min: 6, max: stage.preview ? 12 : 20 },
      speed: { min: 1, max: 3 },
      shape: ['circle', 'square'],
      color: '#ffd166',
      opacity: 0.85,
      // Particles bounce off each other instead of passing through.
      collisions: true,
    }),
  );

  stage.say('particles.create(canvas, { collisions: true, shape })');
  return stage.dispose;
};

export default mount;
