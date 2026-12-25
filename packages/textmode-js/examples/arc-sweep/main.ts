// Arc: arc(width, height, start, end) draws a slice of an ellipse, angles in degrees
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two angles pick the slice; the end angle sweeps around.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let start = 0;
  let end = 270;
  stage.slider('Start', { min: 0, max: 360, step: 5, value: 0, format: (v) => `${v}°`, onInput: (v) => (start = v) });
  const endSlider = stage.slider('End', { min: 0, max: 360, step: 5, value: 270, format: (v) => `${v}°`, onInput: (v) => (end = v) });

  t.draw(() => {
    t.background(12, 6, 18);
    const { cols, rows } = t.grid!;
    if (!endSlider) end = 30 + (t.secs * 80) % 330;
    const w = Math.min(cols * 0.6, rows * 1.1);

    // A wide and a tall ellipse share the same angles, so the width and height arguments show.
    t.char('o');
    t.charColor(255, 150, 120);
    t.push();
    t.translate(-cols * 0.22, 0);
    t.arc(w, w * 0.6, start, end);
    t.pop();

    t.char('#');
    t.charColor(120, 200, 255);
    t.push();
    t.translate(cols * 0.22, 0);
    t.arc(w * 0.5, w, start, end);
    t.pop();

    stage.say(`arc(w, h, ${Math.round(start)}, ${Math.round(end)})`);
  });

  return stage.dispose;
};

export default mount;
