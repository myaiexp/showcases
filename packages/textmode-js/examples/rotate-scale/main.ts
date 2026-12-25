// Rotate and scale: rotateZ() spins in degrees and scale(x, y) stretches later drawing
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scale is applied to everything drawn after it, including the size of rect().' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let sx = 2;
  let sy = 1;
  const sxs = stage.slider('scale x', { min: 0.5, max: 3, step: 0.1, value: sx, onInput: (v) => (sx = v) });
  stage.slider('scale y', { min: 0.5, max: 3, step: 0.1, value: sy, onInput: (v) => (sy = v) });

  t.draw(() => {
    t.background(10, 8, 20);
    const { cols, rows } = t.grid!;
    if (!sxs) {
      sx = 1.5 + Math.sin(t.secs);
      sy = 1.2 + 0.5 * Math.cos(t.secs * 1.3);
    }
    const base = Math.floor(Math.min(cols * 0.12, rows * 0.25));

    t.push();
    t.rotateZ(t.frameCount * 1.5);
    t.scale(sx, sy);
    t.char('#');
    t.charColor(255, 190, 100);
    t.cellColor(40, 20, 60);
    t.rect(base, base);
    t.pop();

    // An unscaled reference square.
    t.push();
    t.translate(-cols * 0.38, -rows * 0.3);
    t.char('.');
    t.charColor(150);
    t.rect(base, base);
    t.pop();
    stage.say(`scale(${sx.toFixed(1)}, ${sy.toFixed(1)})  rotateZ(${(t.frameCount * 1.5) % 360 | 0})`);
  });

  return stage.dispose;
};

export default mount;
