// Confetti built from the heart, star and card-suit shapes the bundle registers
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

  const burst = (): void =>
    void fire({
      count: 70,
      spread: 100,
      scalar: 1.4 * small,
      // Any shape the bundle loads: hearts, stars, polygons, squares, circles and the four suits.
      shapes: ['heart', 'star', 'spades', 'clubs', 'diamonds', 'hearts'],
      colors: ['#ef476f', '#ffd166', '#f8f9fa', '#e63946'],
      position: { x: 50, y: 90 },
      // Slower in a card, so the burst stays inside its 200 px.
      startVelocity: stage.preview ? 22 : 45,
    });
  stage.demo(2400, burst);
  stage.button('Fire', burst);

  stage.say("shapes: ['heart', 'star', 'spades', 'clubs', ...]");
  return stage.dispose;
};

export default mount;
