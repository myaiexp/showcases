// loadTileset: a bitmap sheet becomes the glyph source, tiles numbered from code point 32
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ICON_COLUMNS, ICON_ROWS, makeIconSheet } from '../../shared/core-tileset.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'With no map, tile 0 is a space, tile 1 is "!", tile 2 is a quote mark, and so on.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 16 : 24) }));

  t.setup(async () => {
    // source can be a URL or any CanvasImageSource; here, a canvas the sketch drew itself.
    await t.loadTileset({ source: makeIconSheet(false), columns: ICON_COLUMNS, rows: ICON_ROWS, count: 8 });
  });

  t.draw(() => {
    t.background(10, 12, 24);
    const { cols } = t.grid!;
    // Sequential mapping starts at code point 32, so these characters pick tiles 0..7.
    const chars = Array.from({ length: 8 }, (_, i) => String.fromCharCode(32 + i));
    chars.forEach((c, i) => {
      t.push();
      t.translate(Math.round((i - 3.5) * Math.min(4, cols / 9)), Math.round(Math.sin(t.secs * 2 + i) * 1.5));
      t.char(c);
      t.charColor(120 + i * 18, 255 - i * 14, 200);
      t.cellColor(20, 24, 50);
      t.point();
      t.pop();
    });
    stage.say(`${t.font.characters.length} tiles, first ones are mapped to ${JSON.stringify(chars.join(''))}`);
  });

  return stage.dispose;
};

export default mount;
