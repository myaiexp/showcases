// getSingle('smcp') maps glyph ids to small-cap glyph ids; features beyond liga are applied by hand
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'getPath ignores smcp, so the string is mapped glyph by glyph: charToGlyphIndex, then the getSingle table, then glyphs.get.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const words = ['Small Capitals', 'Hamburgefonstiv', 'Roboto Black'];
  let text = words[0]!;
  let feature = 'smcp';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const map = new Map(font.substitution.getSingle(feature).map((s) => [s.sub as number, s.by as number]));
    const size = Math.min(stage.height * 0.3, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const scale = size / font.unitsPerEm;
    const ids = [...text].map((ch) => font.charToGlyphIndex(ch));
    const swapped = ids.map((id) => map.get(id) ?? id);
    const rows = [
      { label: 'plain', ids, fill: INK },
      { label: `${feature} applied`, ids: swapped, fill: ACCENT },
    ];
    rows.forEach((row, r) => {
      const width = row.ids.reduce((sum, id) => sum + font.glyphs.get(id).advanceWidth * scale, 0);
      let x = (stage.width - width) / 2;
      const y = stage.height * (r === 0 ? 0.36 : 0.72);
      row.ids.forEach((id, i) => {
        const g = font.glyphs.get(id);
        g.draw(c, x, y, size, { fill: id !== ids[i] ? ACCENT : INK });
        x += g.advanceWidth * scale;
      });
      c.fillStyle = '#7d8799';
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'left';
      c.fillText(row.label, 10, y - size * 0.95);
    });
    c.fillStyle = INK;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`getSingle('${feature}'): ${map.size} substitutions`, stage.width / 2, stage.height - 10);
  };

  render();
  if (stage.preview) stage.every(1500, (i) => ((text = words[(i + 1) % words.length]!), render()));
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.select('Feature', {
    options: [
      { value: 'smcp', label: 'smcp (lowercase to small caps)' },
      { value: 'c2sc', label: 'c2sc (capitals to small caps)' },
    ],
    value: feature,
    onChange: (v) => ((feature = v), render()),
  });
  return stage.dispose;
};

export default mount;
