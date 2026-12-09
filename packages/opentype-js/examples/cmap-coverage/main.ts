// cmap.glyphIndexMap grouped into Unicode blocks as a coverage map across fonts
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Source Sans Pro', 'Changa', 'Scheherazade', 'Jomhuria', 'Vibur', 'Noto Emoji', 'Zycon'];
const BLOCKS: [string, number, number][] = [
  ['Latin', 0x20, 0x7f], ['Latin-1', 0xa0, 0xff], ['Latin Ext', 0x100, 0x17f], ['Greek', 0x370, 0x3ff], ['Cyrillic', 0x400, 0x4ff],
  ['Arabic', 0x600, 0x6ff], ['Punct', 0x2000, 0x206f], ['Arrows', 0x2190, 0x21ff], ['Math', 0x2200, 0x22ff], ['Symbols', 0x2600, 0x26ff], ['Emoji', 0x1f300, 0x1f64f],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Brightness is the share of a block\'s code points that cmap.glyphIndexMap maps to a glyph.' });
  const g = stage.ctx;
  const names = stage.preview ? NAMES.slice(0, 6) : NAMES;
  const fonts = await Promise.all(names.map(async (n) => opentype.parse(await fontFile(n))));

  // For each font, how much of every block does the cmap cover?
  const coverage = fonts.map((font) => {
    const map = (font.tables.cmap as { glyphIndexMap: Record<string, number> }).glyphIndexMap;
    const points = Object.keys(map).map(Number);
    return BLOCKS.map(([, from, to]) => points.filter((p) => p >= from && p <= to).length / (to - from + 1));
  });

  function draw(reveal: number) {
    stage.clear();
    const left = stage.preview ? 70 : 110;
    const top = stage.preview ? 40 : 56;
    const cw = (stage.width - left - 8) / BLOCKS.length;
    const rh = Math.min(34, (stage.height - top - 8) / fonts.length);
    g.font = `${stage.preview ? 8 : 11}px ui-monospace, monospace`;
    BLOCKS.forEach(([name], c) => {
      g.save();
      g.translate(left + c * cw + cw / 2, top - 6);
      g.rotate(-Math.PI / 4);
      g.fillStyle = GUIDE;
      g.fillText(name, 0, 0);
      g.restore();
    });
    fonts.forEach((font, r) => {
      const y = top + r * rh;
      g.fillStyle = INK;
      g.fillText((font.getEnglishName('fontFamily') ?? '').slice(0, stage.preview ? 10 : 16), 6, y + rh / 2 + 3);
      BLOCKS.forEach((_, c) => {
        const frac = coverage[r]![c]!;
        const shown = c / BLOCKS.length < reveal;
        g.fillStyle = `rgba(255,200,87,${shown ? 0.07 + 0.93 * frac : 0.05})`;
        g.fillRect(left + c * cw + 1, y + 1, cw - 2, rh - 2);
        if (!stage.preview && frac > 0 && shown) {
          g.fillStyle = frac > 0.5 ? '#12151b' : ACCENT;
          g.fillText(`${Math.round(frac * 100)}`, left + c * cw + 4, y + rh / 2 + 3);
        }
      });
    });
  }

  if (stage.preview) {
    stage.frame((t) => draw(((t % 4000) / 2500)));
  } else {
    draw(1);
    stage.say('Numbers are percentages of the block covered.');
  }
  return stage.dispose;
};

export default mount;
