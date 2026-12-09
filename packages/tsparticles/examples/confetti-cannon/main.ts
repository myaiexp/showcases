// The confetti bundle on a stage canvas: every click fires a burst from that spot
import { confetti } from '@tsparticles/confetti';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click anywhere.' });

  // confetti.create() binds the bundle to one canvas; its container is keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `confetti-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.root.append(canvas);

  // create() fires once straight away with these defaults, so it starts with an empty burst.
  const fire = await confetti.create(canvas, { count: 0 });
  // Every later call adds one more burst to the same container: own it once.
  stage.own(await fire({ count: 0 }));

  const burst = (x: number, y: number): void => {
    void fire({
      // position is a percentage of the canvas.
      position: { x: (x / stage.width) * 100, y: (y / stage.height) * 100 },
      count: stage.preview ? 60 : 90,
      // Straight up, in a 70° fan, fast enough to clear the top in a card.
      angle: 90,
      spread: 70,
      startVelocity: stage.preview ? 28 : 45,
      scalar: stage.preview ? 0.9 : 1,
      shapes: ['square', 'circle', 'star'],
      colors: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#ffffff'],
    });
  };

  stage.root.addEventListener(
    'click',
    (e) => {
      const r = stage.root.getBoundingClientRect();
      burst(e.clientX - r.left, e.clientY - r.top);
    },
    { signal: stage.signal },
  );
  stage.demo(1400, () => stage.ghost.click(stage.width * (0.2 + Math.random() * 0.6), stage.height * 0.85));
  stage.say('confetti.create(canvas) → fire({ position, angle, spread })');
  return stage.dispose;
};

export default mount;
