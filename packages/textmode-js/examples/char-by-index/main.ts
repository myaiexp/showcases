// Char by string or glyph index: char() takes a character or a position in the atlas
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left half: char(index) walks the font atlas. Right half: char("string") picks letters.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(8, 8, 16);
    const { cols, rows } = t.grid!;
    const half = Math.floor(cols / 2);
    const total = t.font.characters.length;
    // Scrolling offset into the atlas, advancing a few glyphs per frame.
    const offset = Math.floor(t.secs * 20);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (x < half) {
          // Numeric glyph index: the first glyph in the atlas is 0.
          t.char((offset + y * half + x) % total);
          t.charColor(110, 190, 255);
        } else {
          // A one-character string. The text of "textmode" cycles along the row.
          t.char('textmode'[(x + y + Math.floor(t.secs * 4)) % 8]!);
          t.charColor(255, 190, 110);
        }
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    // Called with no argument, char() returns the current glyph.
    stage.say(`${total} glyphs in the atlas, char() now returns '${t.char()}'`);
  });

  return stage.dispose;
};

export default mount;
