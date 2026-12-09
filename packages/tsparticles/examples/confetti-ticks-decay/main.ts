// ticks sets how long a piece lives; decay sets how fast it slows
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

  const compare = (): void => {
    // Short-lived and quick to stop on the left; long-lived and coasting on the right.
    void fire({ position: { x: 25, y: 80 }, ticks: 60, decay: 0.8, count: 50, colors: ['#ff6b6b'], scalar: small });
    void fire({ position: { x: 75, y: 80 }, ticks: 400, decay: 0.95, count: 50, colors: ['#4dabf7'], scalar: small });
  };
  stage.demo(3000, compare);
  stage.button('Fire', compare);

  stage.say('red: ticks 60, decay 0.8 · blue: ticks 400, decay 0.95');
  return stage.dispose;
};

export default mount;
