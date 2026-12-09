// flat turns off the tilt and wobble; scalar makes every piece bigger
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

  const pair = (): void => {
    // Left: flat pieces keep facing you. Right: the default tumbling paper.
    void fire({ position: { x: 28, y: 90 }, flat: true, scalar: 2.2 * small, count: 30, spread: 60 });
    void fire({ position: { x: 72, y: 90 }, flat: false, scalar: 2.2 * small, count: 30, spread: 60 });
  };
  stage.demo(2600, pair);
  stage.button('Fire', pair);

  stage.say('flat: true (left) vs false (right), scalar: 2.2');
  return stage.dispose;
};

export default mount;
