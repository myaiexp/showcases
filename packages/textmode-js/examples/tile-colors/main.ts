// Tile colours: useTileColors() keeps a coloured tileset's own pixels instead of recolouring them
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ICON_COLUMNS, ICON_MAP, ICON_ROWS, makeIconSheet } from '../../shared/core-tileset.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Off: glyphs take the current glyph colour. On: each icon keeps its drawn colours.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 16 : 24) }));
  let keep = true;
  stage.toggle('useTileColors', { checked: true, onChange: (v) => (keep = v) });

  t.setup(async () => {
    await t.loadTileset({ source: makeIconSheet(true), columns: ICON_COLUMNS, rows: ICON_ROWS, map: ICON_MAP });
  });

  t.draw(() => {
    t.background(10, 10, 20);
    const { cols } = t.grid!;
    // Cards flip the setting every two seconds.
    const on = stage.preview ? Math.floor(t.secs / 2) % 2 === 0 : keep;
    t.useTileColors(on);
    const gap = Math.min(4, Math.floor(cols / 9));
    for (let i = 0; i < 8; i++) {
      t.push();
      t.translate(Math.round((i - 3.5) * gap), Math.round(Math.sin(t.secs * 2 + i) * 1.5));
      t.char('ABCDEFGH'[i]!);
      // Used only when tile colours are off.
      t.charColor(255, 200, 80);
      t.cellColor(30, 20, 50);
      t.point();
      t.pop();
    }
    stage.say(`useTileColors(${on})`);
  });

  return stage.dispose;
};

export default mount;
