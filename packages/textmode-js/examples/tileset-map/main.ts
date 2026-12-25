// Tileset map: an inline map names each tile, so char('A') and char(0) both draw the first tile
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ICON_COLUMNS, ICON_MAP, ICON_NAMES, ICON_ROWS, makeIconSheet } from '../../shared/core-tileset.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Top row: by character from the map. Bottom row: by numeric glyph index.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 16 : 24) }));

  t.setup(async () => {
    // map rows follow the sheet: 'ABCD' for the first row of tiles, 'EFGH' for the second.
    await t.loadTileset({ source: makeIconSheet(false), columns: ICON_COLUMNS, rows: ICON_ROWS, map: ICON_MAP });
  });

  t.draw(() => {
    t.background(12, 10, 22);
    const { cols } = t.grid!;
    const gap = Math.min(4, Math.floor(cols / 9));
    for (let i = 0; i < 8; i++) {
      const x = Math.round((i - 3.5) * gap);
      const lit = Math.floor(t.secs * 3) % 8 === i;
      t.push();
      t.translate(x, -2);
      t.char('ABCDEFGH'[i]!);
      t.charColor(lit ? 255 : 150, lit ? 230 : 160, lit ? 120 : 200);
      t.point();
      t.translate(0, 4);
      // The same tile again, addressed by its position in the atlas.
      t.char(i);
      t.charColor(lit ? 255 : 150, lit ? 150 : 200, lit ? 150 : 160);
      t.point();
      t.pop();
    }
    stage.say(`'${'ABCDEFGH'[Math.floor(t.secs * 3) % 8]}' = char(${Math.floor(t.secs * 3) % 8}) = ${ICON_NAMES[Math.floor(t.secs * 3) % 8]}`);
  });

  return stage.dispose;
};

export default mount;
