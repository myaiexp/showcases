// Low gravity and sideways drift make confetti hang in the air like snow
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

  const float = (): void =>
    void fire({
      count: 50,
      position: { x: 20 + Math.random() * 60, y: 0 },
      // Pointing down from the top edge, with no launch speed to speak of.
      angle: 270,
      spread: 160,
      startVelocity: 6,
      // gravity scales the fall (1 is normal); drift pushes every piece sideways.
      gravity: 0.25,
      drift: 1.5,
      ticks: 600,
      colors: ['#e0fbfc', '#c2dfe3', '#9db4c0'],
      scalar: 0.8 * small,
    });
  stage.demo(1800, float);
  stage.button('Release', float);

  stage.say('gravity: 0.25, drift: 1.5, ticks: 600');
  return stage.dispose;
};

export default mount;
