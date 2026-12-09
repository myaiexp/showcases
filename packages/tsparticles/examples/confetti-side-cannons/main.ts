// Two confetti cannons in the bottom corners, aimed inward with angle and spread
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

  const volley = (): void => {
    // angle is in degrees, counter-clockwise from the right: 60 leans right, 120 leans left.
    void fire({
      position: { x: 0, y: 100 },
      angle: 60,
      spread: 55,
      count: 60,
      startVelocity: 55 * small,
      scalar: small,
    });
    void fire({
      position: { x: 100, y: 100 },
      angle: 120,
      spread: 55,
      count: 60,
      startVelocity: 55 * small,
      scalar: small,
    });
  };
  stage.demo(2600, volley);
  stage.button('Fire both', volley);

  stage.say('angle: 60 and 120 from position 0/100 and 100/100');
  return stage.dispose;
};

export default mount;
