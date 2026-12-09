// glyph.drawPoints draws the outline's points: blue on the curve, red off it
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, PAPER_INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { paper: true, hint: 'Type a character. drawPoints hard-codes blue and red, which is why this pane is light.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let char = 'S';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const size = stage.height * 0.82;
    const x = (stage.width - glyph.advanceWidth * (size / font.unitsPerEm)) / 2;
    const y = stage.height * 0.8;
    c.globalAlpha = 0.18;
    glyph.draw(c, x, y, size, { fill: PAPER_INK });
    c.globalAlpha = 1;
    glyph.drawPoints(c, x, y, size);
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((char = 'SgRa@&'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'S'), render()) });
  return stage.dispose;
};

export default mount;
