// Glyph source: t.font exposes characters and characterMap for fonts and tilesets alike
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The grid below is every glyph the active font offers, in atlas order.' });
  const start = stage.preview ? 16 : 14;
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(start) }));
  stage.slider('Font size', { min: 8, max: 24, step: 1, value: start, onInput: (v) => t.fontSize(stage.fontSize(v)) });

  t.draw(() => {
    t.background(6, 8, 14);
    const { cols, rows } = t.grid!;
    const source = t.font;
    const glyphs = source.characters;
    // Scroll through the atlas a row at a time so the whole set is eventually shown.
    const perPage = cols * (rows - 2);
    const page = Math.floor(t.secs / 1.5) % Math.max(1, Math.ceil(glyphs.length / perPage));
    for (let i = 0; i < perPage; i++) {
      const g = glyphs[page * perPage + i];
      if (!g) break;
      t.char(g.character);
      t.charColor(100 + (i % cols) * 4, 180, 255 - (i % 9) * 12);
      t.push();
      t.translate((i % cols) - cols / 2, Math.floor(i / cols) - rows / 2);
      t.point();
      t.pop();
    }
    t.printAlign('left', 'bottom');
    t.charColor(255, 220, 140);
    t.cellColor(0);
    t.print(stage.preview ? ` ${glyphs.length} glyphs, page ${page + 1} ` : ` ${glyphs.length} glyphs, page ${page + 1}, characterMap has ${source.characterMap.size} entries, fontSize ${source.fontSize} `, -cols / 2, rows / 2);
  });

  return stage.dispose;
};

export default mount;
