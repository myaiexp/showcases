// Typewriter: print() draws a growing prefix of a string, styled by the current drawing state
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'charColor(), cellColor() and invert() style printed text like any other glyph.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const text = 'SIGNAL ONLINE\nall systems nominal\nawaiting input_';

  t.draw(() => {
    t.background(6, 12, 14);
    const { cols, rows } = t.grid!;
    const shown = Math.floor(t.secs * 12) % (text.length + 30);
    t.printAlign('left', 'top');
    t.charColor(120, 255, 180);
    t.cellColor(10, 28, 28);
    t.print(text.slice(0, shown), Math.round(-cols * 0.3), Math.round(-rows * 0.2));

    // A block cursor: inverted state swaps glyph and cell colours for what follows.
    t.invert(Math.floor(t.secs * 3) % 2 === 0);
    t.print(' ', Math.round(-cols * 0.3), Math.round(rows * 0.3));
    t.invert(false);
  });

  return stage.dispose;
};

export default mount;
