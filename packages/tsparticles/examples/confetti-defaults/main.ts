// The confetti bundle with no options: a burst from the middle every few seconds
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

  // Every option left at its default: 50 pieces, straight up (90°), a 45° fan, from the centre.
  // A card is 200 px tall, so there the only change is a slower launch that keeps it in view.
  stage.demo(2200, () => void fire(stage.preview ? { startVelocity: 25 } : {}));
  stage.button('Fire', () => void fire({}));

  stage.say('fire({}): count 50, angle 90, spread 45, position 50/50');
  return stage.dispose;
};

export default mount;
