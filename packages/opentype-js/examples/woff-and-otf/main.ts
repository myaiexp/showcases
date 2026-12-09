// The same Fira Sans parsed from its .woff and its .otf: different file sizes, the same outlines
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['Typography', 'Wöff & Otf', 'Same glyphs', 'Zip it up'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The WOFF is the same font, deflate-compressed per table; parse() unpacks it with its own inflater.' });
  const g = stage.ctx;

  // Two files, one parse call each: the signature ('wOFF' or 'OTTO') decides how the tables are read.
  const otfBytes = await fontFile('Fira Sans');
  const woffBytes = await fontFile('Fira Sans WOFF');
  const otf = opentype.parse(otfBytes);
  const woff = opentype.parse(woffBytes);

  let text = WORDS[0]!;
  const rows = [
    { label: 'FiraSansOT-Medium.otf', font: otf, bytes: otfBytes.byteLength, fill: INK },
    { label: 'FiraSansMedium.woff', font: woff, bytes: woffBytes.byteLength, fill: ACCENT },
  ];

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.22, (stage.width * 0.84) / otf.getAdvanceWidth(text, 1));
    const maxBytes = Math.max(...rows.map((r) => r.bytes));
    const fs = stage.preview ? 11 : 13;
    g.font = `${fs}px ui-monospace, monospace`;
    g.textBaseline = 'middle';

    rows.forEach((row, i) => {
      const top = stage.height * (i === 0 ? 0.04 : 0.5);
      const baseline = top + stage.height * 0.27;
      const x = (stage.width - row.font.getAdvanceWidth(text, size)) / 2;
      {
        const p = row.font.getPath(text, x, baseline, size);
        p.fill = row.fill;
        p.draw(g);
      }
      // The byte bar is drawn to scale: the WOFF is the shorter one.
      const barY = baseline + stage.height * 0.1;
      const w = (stage.width * 0.6 * row.bytes) / maxBytes;
      g.fillStyle = row.fill;
      g.globalAlpha = 0.85;
      g.fillRect(stage.width * 0.05, barY - 4, w, 8);
      g.globalAlpha = 1;
      g.fillStyle = GUIDE;
      g.fillText(`${row.label}  ${(row.bytes / 1024).toFixed(1)} KB`, stage.width * 0.05 + w + 8, barY);
    });

    // Compare outline by outline: the glyphs this text uses, drawn from either parse.
    const a = otf.stringToGlyphs(text);
    const b = woff.stringToGlyphs(text);
    const same = a.filter((glyph, i) => glyph.path.toPathData({ flipY: false }) === b[i]!.path.toPathData({ flipY: false })).length;
    g.fillStyle = INK;
    g.textBaseline = 'alphabetic';
    g.fillText(`${same} of ${a.length} glyph outlines identical`, stage.width * 0.05, stage.height - 8);
  }

  draw();
  let n = 0;
  stage.every(1600, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
