// The canvas: effects sharing a canvas are drawn together, in the order they started
import { createEffect, fade } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both effects draw on one canvas. The one started last is on top.' });
  stage.scene.style.flexDirection = 'row';
  stage.scene.style.gap = stage.preview ? '12px' : '40px';
  const redFirst = stage.button(stage.preview ? 'red, blue' : 'Red first');
  const blueFirst = stage.button(stage.preview ? 'blue, red' : 'Blue first');
  const cx = stage.width / 2;
  const cy = stage.height * 0.35;
  const s = stage.height / 420;

  // One big, still disc per effect: only the draw order tells them apart.
  const disc = (color: string, dx: number) => {
    return createEffect({
      canvas: stage.canvas,
      origin: { x: cx + dx * s, y: cy },
      schedule: { bursts: [{ count: 1 }] },
      particleInit: { size: 130 * s, color, shape: { type: 'circle' }, lifetime: 2 },
      behaviors: [fade(0.1, 0.5)],
      lighting: null,
    });
  };

  redFirst.addEventListener('click', () => {
    stage.own(disc('#ef4444', -35));
    stage.own(disc('#3b82f6', 35));
    stage.say('started: red, then blue (blue on top)');
  });
  blueFirst.addEventListener('click', () => {
    stage.own(disc('#3b82f6', 35));
    stage.own(disc('#ef4444', -35));
    stage.say('started: blue, then red (red on top)');
  });

  let flip = false;
  stage.demo(2600, () => stage.press((flip = !flip) ? redFirst : blueFirst));
  return stage.dispose;
};

export default mount;
