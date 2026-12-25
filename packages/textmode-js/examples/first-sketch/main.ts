// First sketch: the smallest complete sketch, create plus draw
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'create() makes the canvas, draw() runs once per frame.' });
  // The one required call. frameRate and fontSize are the options this sketch cares about.
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 16) }));

  t.draw(() => {
    // The callback describes the whole frame, so it starts by painting the background.
    t.background(18, 20, 28);

    // Drawing state first: which glyph, which glyph colour, which cell colour.
    t.char('@');
    t.charColor(255, 180, 90);
    t.cellColor(0, 0, 0);

    // Sizes are in cells, so rect(12, 8) is a block 12 cells wide and 8 tall around the centre.
    t.rotateZ(t.frameCount * 2);
    t.rect(12, 8);
  });

  return stage.dispose;
};

export default mount;
