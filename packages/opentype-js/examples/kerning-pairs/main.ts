// Font.getKerningValue for pairs such as AV, To, Ty and LT: the value, and the gap with kerning off and on
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const PAIRS = ['AV', 'To', 'Ty', 'LT', 'Wa', 'r.', 'AT', 'Yo'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The value is in font units and is added to the left glyph\'s advance. Negative pulls the pair together.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let pair = PAIRS[0]!;

  function draw() {
    stage.clear();
    const [left, right] = [...pair];
    const lg = font.charToGlyph(left ?? ' ');
    const rg = font.charToGlyph(right ?? ' ');
    // The call this example is about: a signed number of font units for this glyph pair.
    const value = font.getKerningValue(lg, rg);

    const size = Math.min(stage.height * 0.36, (stage.width * 0.7) / font.getAdvanceWidth(pair, 1, { kerning: false }));
    const scale = size / font.unitsPerEm;
    const x = (stage.width - font.getAdvanceWidth(pair, size, { kerning: false })) / 2;
    const rows: [number, boolean, string][] = [
      [stage.height * 0.36, false, INK],
      [stage.height * 0.74, true, ACCENT],
    ];
    const xRight = x + lg.advanceWidth * scale;
    for (const [y, kerning, color] of rows) {
      const p = font.getPath(pair, x, y, size, { kerning });
      p.fill = color;
      p.draw(g);
      g.strokeStyle = GUIDE;
      const rx = xRight + (kerning ? value * scale : 0);
      g.beginPath();
      g.moveTo(rx, y - size * 0.75);
      g.lineTo(rx, y + 6);
      g.stroke();
      g.font = '12px ui-monospace, monospace';
      g.fillStyle = color;
      g.fillText(kerning ? 'kerning: true' : 'kerning: false', 12, y - size * 0.75);
    }
    g.fillStyle = GUIDE;
    g.font = `${stage.preview ? 12 : 14}px ui-monospace, monospace`;
    g.fillText(`getKerningValue('${left}', '${right}') = ${value}  (${(value * scale).toFixed(1)} px here)`, 12, stage.height - 10);
  }

  draw();
  let n = 0;
  stage.every(1400, () => {
    if (!stage.preview) return;
    pair = PAIRS[++n % PAIRS.length]!;
    draw();
  });
  stage.select('Pair', { options: PAIRS.map((p) => ({ label: p, value: p })), value: pair, onChange: (v) => { pair = v; draw(); } });
  stage.text('Or type two letters', { value: pair, size: 4, onChange: (v) => { if ([...v].length === 2) { pair = v; draw(); } } });
  return stage.dispose;
};

export default mount;
