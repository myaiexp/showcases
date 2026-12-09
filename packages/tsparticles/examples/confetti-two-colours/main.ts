// Tiny bursts from both edges add up to a steady two-colour stream
import { confetti } from '@tsparticles/confetti';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // confetti.create() draws on this canvas; its container is keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `confetti-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.root.append(canvas);
  // create() fires once at once with its defaults: count 0 makes that an empty burst.
  const fire = await confetti.create(canvas, { count: 0 });
  stage.own(await fire({ count: 0 }));
  const small = stage.preview ? 0.6 : 1;

  const colors = ['#2a9d8f', '#f4a261'];
  // Two pieces from each side every 60 ms: many small fires read as one continuous stream.
  stage.every(60, () => {
    void fire({
      count: 2,
      angle: 60,
      spread: 55,
      position: { x: 0, y: 70 },
      colors,
      scalar: small,
      startVelocity: 40 * small,
    });
    void fire({
      count: 2,
      angle: 120,
      spread: 55,
      position: { x: 100, y: 70 },
      colors,
      scalar: small,
      startVelocity: 40 * small,
    });
  });

  stage.say('fire({ count: 2 }) every 60 ms from both edges');
  return stage.dispose;
};

export default mount;
