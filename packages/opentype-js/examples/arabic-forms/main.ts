// stringToGlyphs shapes Arabic: isolated glyphs become init / medi / fina forms inside a word
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Row 1: each letter alone (charToGlyph). Row 2: the glyphs stringToGlyphs picks, named by form. Row 3: the whole word through getPath.' });
  const font = opentype.parse(await fontFile('Scheherazade'));
  const words = ['سلام', 'بسم', 'كتاب', 'محمد'];
  let text = words[0]!;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const shaped = font.stringToGlyphs(text);
    // Shaped glyphs come left to right as displayed; the isolated row follows the same order.
    const isolated = [...text].reverse().map((ch) => font.charToGlyph(ch));
    const rowH = (stage.height - 20) / 3;
    const size = Math.min(rowH * 0.7, (stage.width - 30) / Math.max(shaped.length + 1, 4) / 0.75);
    const scale = size / font.unitsPerEm;
    const row = (glyphs: opentype.Glyph[], r: number, fill: string, label: string, names: boolean) => {
      const total = glyphs.reduce((sum, g) => sum + g.advanceWidth * scale, 0) + (glyphs.length - 1) * 8;
      let x = (stage.width - total) / 2;
      const y = r * rowH + rowH * 0.62;
      glyphs.forEach((g) => {
        g.draw(c, x, y, size, { fill });
        if (names) {
          c.fillStyle = GUIDE;
          c.font = `${stage.preview ? 8 : 10}px ui-monospace, monospace`;
          c.textAlign = 'center';
          const form = (g.name ?? '').replace(/^uni[0-9A-F]+\.?/, '') || 'isol';
          c.fillText(form.slice(0, stage.preview ? 9 : 18), x + (g.advanceWidth * scale) / 2, y + rowH * 0.24);
        }
        x += g.advanceWidth * scale + 8;
      });
      c.fillStyle = '#7d8799';
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'left';
      c.fillText(label, 10, r * rowH + 16);
    };
    row(isolated, 0, INK, 'charToGlyph', false);
    row(shaped, 1, ACCENT, 'stringToGlyphs', !stage.preview);
    const w = font.getAdvanceWidth(text, size);
    const joined = font.getPath(text, (stage.width - w) / 2, 2 * rowH + rowH * 0.62, size);
    joined.fill = INK;
    joined.draw(c);
    c.fillStyle = '#7d8799';
    c.font = '11px ui-monospace, monospace';
    c.textAlign = 'left';
    c.fillText('getPath', 10, 2 * rowH + 16);
  };

  render();
  if (stage.preview) stage.every(1700, (i) => ((text = words[(i + 1) % words.length]!), render()));
  stage.text('Arabic', { value: text, onChange: (v) => ((text = v || 'ب'), render()) });
  return stage.dispose;
};

export default mount;
