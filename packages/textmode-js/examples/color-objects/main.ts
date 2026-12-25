// TextmodeColor: t.color() makes a reusable colour with rgb, rgba, normalized and withAlpha
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One colour object, reused for the glyphs and, with other alphas, for the cells.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const amber = t.color(255, 190, 90);
  let alpha = 255;
  const slider = stage.slider('Alpha', { min: 0, max: 255, step: 5, value: 255, onInput: (v) => (alpha = v) });

  t.draw(() => {
    t.background(20, 40, 90);
    const { cols, rows } = t.grid!;
    if (!slider) alpha = Math.round(127 + 127 * Math.sin(t.secs * 2));
    // withAlpha() returns a new colour, the original is untouched.
    const faded = amber.withAlpha(alpha);

    for (let i = 0; i < 4; i++) {
      t.push();
      t.translate((i - 1.5) * cols * 0.23, 0);
      t.char('#');
      t.charColor(i === 0 ? amber : faded);
      t.cellColor(i % 2 ? t.color('#ff4f9a').withAlpha(alpha) : t.color(0, 0, 0, 90));
      t.rect(cols * 0.2, rows * 0.6);
      t.pop();
    }

    stage.say(`rgb ${amber.rgb.join(',')}  rgba ${faded.rgba.join(',')}  normalized ${faded.normalized.map((n) => n.toFixed(2)).join(',')}`);
  });

  return stage.dispose;
};

export default mount;
