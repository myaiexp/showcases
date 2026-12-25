// Axis helpers: translateX(), translateY() and translateZ() set a component or read it back
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each axis is moved with its own call; called bare, the same helper returns the current offset.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(6, 8, 16);
    const { cols, rows } = t.grid!;
    t.push();
    // Axis by axis: x swings, y bobs, z stays at zero (a 2D scene).
    t.translateX(Math.sin(t.secs) * cols * 0.3);
    t.translateY(Math.cos(t.secs * 1.7) * rows * 0.3);
    t.char('@');
    t.charColor(255, 190, 90);
    t.rect(4, 3);
    // Read the accumulated translation back from the same helpers.
    const x = t.translateX();
    const y = t.translateY();
    const z = t.translateZ();
    t.pop();

    stage.say(`translateX() ${x.toFixed(1)}  translateY() ${y.toFixed(1)}  translateZ() ${z.toFixed(1)}`);
  });

  return stage.dispose;
};

export default mount;
