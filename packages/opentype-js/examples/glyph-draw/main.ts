// glyph.draw(ctx, x, y, size, options) draws one glyph; advanceWidth places the next one
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No Font.draw here: stringToGlyphs gives the glyphs, and each one is drawn by Glyph.draw at x += advanceWidth.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'Glyph.draw';

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const glyphs = font.stringToGlyphs(text);
    const size = Math.min(stage.height * 0.4, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 1));
    const scale = size / font.unitsPerEm;
    let x = (stage.width - glyphs.reduce((sum, g) => sum + g.advanceWidth * scale, 0)) / 2;
    glyphs.forEach((glyph, i) => {
      const bob = Math.sin(t / 400 - i * 0.6) * size * 0.12;
      glyph.draw(c, x, stage.height / 2 + size * 0.35 + bob, size, { fill: bob < 0 ? ACCENT : INK });
      x += glyph.advanceWidth * scale;
    });
  });

  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  return stage.dispose;
};

export default mount;
