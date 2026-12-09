// getFeature('aalt') returns { sub: glyph id, by: id or [alternate ids] }
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type a letter: its aalt record lists the glyphs a font menu could offer instead (small cap, superscript, old-style figure …).' });
  const font = opentype.parse(await fontFile('Source Sans Pro'));
  const records = font.substitution.getFeature('aalt') ?? [];
  const byGlyph = new Map(records.map((r) => [r.sub as number, [r.by].flat() as number[]]));
  const chars = [...'AaGgRQ1&@fi'].filter((ch) => byGlyph.has(font.charToGlyphIndex(ch)));
  let char = chars[0]!;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const id = font.charToGlyphIndex(char);
    const alts = byGlyph.get(id) ?? [];
    const size = Math.min(stage.height * 0.5, (stage.width - 40) / (alts.length + 1.6) / 0.75);
    const scale = size / font.unitsPerEm;
    const cell = Math.min(size * 0.9, (stage.width - 20) / (alts.length + 1));
    const x0 = (stage.width - cell * (alts.length + 1)) / 2;
    [id, ...alts].forEach((gid, i) => {
      const g = font.glyphs.get(gid);
      const x = x0 + i * cell + (cell - g.advanceWidth * scale) / 2;
      g.draw(c, x, stage.height * 0.55, size, { fill: i === 0 ? INK : ACCENT });
      c.fillStyle = i === 0 ? GUIDE : '#9aa3b5';
      c.font = `${stage.preview ? 9 : 11}px ui-monospace, monospace`;
      c.textAlign = 'center';
      c.fillText(g.name ?? `#${gid}`, x0 + i * cell + cell / 2, stage.height * 0.55 + size * 0.28);
    });
    c.fillStyle = INK;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`'${char}': ${alts.length} alternate${alts.length === 1 ? '' : 's'} in aalt`, stage.width / 2, stage.height - 12);
  };

  render();
  if (stage.preview) stage.every(1500, (i) => ((char = chars[(i + 1) % chars.length]!), render()));
  stage.text('Letter', { value: char, onChange: (v) => ((char = v.slice(-1) || 'A'), render()) });
  return stage.dispose;
};

export default mount;
