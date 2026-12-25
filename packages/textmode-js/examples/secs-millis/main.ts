// Elapsed time: secs and millis pulse a colour, and assigning one updates the other
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Seek with the slider: setting secs moves millis with it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.slider('Seek (secs)', { min: 0, max: 20, step: 0.5, value: 0, onInput: (v) => (t.secs = v) });

  t.draw(() => {
    t.background(6, 6, 16);
    const { cols, rows } = t.grid!;
    // One full pulse per second.
    const pulse = Math.sin(t.secs * Math.PI * 2);
    t.char('@');
    t.charColor(200 + pulse * 55, 180, 255);
    t.cellColor(20 + pulse * 15, 10, 40);
    t.rect(Math.floor(cols * 0.3 + pulse * 4), Math.floor(rows * 0.5 + pulse * 2));

    stage.say(`secs ${t.secs.toFixed(2)}   millis ${Math.round(t.millis)}`);
  });

  return stage.dispose;
};

export default mount;
