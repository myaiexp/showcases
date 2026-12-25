// Shifted ramps: ramp.shift(n) returns a rotated copy, so the glyph vocabulary cycles over time
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The value field never changes; the ramp underneath it keeps rotating.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const base = t.createGlyphRamp('0123456789ABCDEF');
  let speed = 0.08;
  stage.slider('Shift per frame', { min: 0, max: 0.4, step: 0.02, value: speed, onInput: (v) => (speed = v) });

  t.draw(() => {
    t.background(4, 10, 8);
    const { cols, rows } = t.grid!;
    // shift() returns a new ramp each time and leaves the base ramp alone.
    const shifted = base.shift(t.frameCount * speed);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = (x / cols + y / rows / 2) % 1;
        t.char(shifted.at(v));
        t.charColor(60 + v * 120, 255 - v * 90, 120);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
  });

  return stage.dispose;
};

export default mount;
