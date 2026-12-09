// The README's first step: bytes through opentype.parse become a Font with a name, a glyph count and metrics
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Vibur', 'Source Sans Pro'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each font is raw bytes first: parse() reads the tables and gives back one Font.' });
  const { ctx: g } = stage;

  // Step one: the file's bytes. Step two: parse them into a Font.
  const fonts = await Promise.all(
    NAMES.map(async (name) => {
      const buffer = await fontFile(name);
      return { name, bytes: buffer.byteLength, font: opentype.parse(buffer) };
    }),
  );

  let current = 0;
  let text = 'Hamburgefonstiv';

  function draw() {
    const { font, bytes } = fonts[current]!;
    stage.clear();
    const size = Math.min(stage.height * (stage.preview ? 0.27 : 0.3), (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * (stage.preview ? 0.36 : 0.4);
    const scale = size / font.unitsPerEm;

    // ascender and descender are in font units: scale them to pixels to see where they sit.
    g.strokeStyle = GUIDE;
    g.lineWidth = 1;
    g.setLineDash([4, 4]);
    for (const y of [baseline - font.ascender * scale, baseline, baseline - font.descender * scale]) {
      g.beginPath();
      g.moveTo(stage.width * 0.05, y);
      g.lineTo(stage.width * 0.95, y);
      g.stroke();
    }
    g.setLineDash([]);
    {
      const p = font.getPath(text, x, baseline, size);
      p.fill = INK;
      p.draw(g);
    }

    const rows: [string, string][] = [
      ['family', font.getEnglishName('fontFamily') ?? '?'],
      ['glyphs', String(font.numGlyphs)],
      ['unitsPerEm', String(font.unitsPerEm)],
      ['ascender', String(font.ascender)],
      ['descender', String(font.descender)],
      ['file', `${(bytes / 1024).toFixed(0)} KB ${font.outlinesFormat}`],
    ];
    if (stage.preview) {
      // A card has room for two lines: the name, and the headline numbers.
      g.font = '12px ui-monospace, monospace';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillStyle = ACCENT;
      g.fillText(rows[0]![1], stage.width / 2, stage.height * 0.8);
      g.fillStyle = GUIDE;
      g.fillText(`${font.numGlyphs} glyphs · ${font.unitsPerEm} upm`, stage.width / 2, stage.height * 0.8 + 18);
      g.textAlign = 'start';
      return;
    }
    const top = stage.height * 0.68;
    const rowH = stage.preview ? 14 : 20;
    g.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    g.textBaseline = 'middle';
    rows.forEach(([k, v], i) => {
      const col = i % 2;
      const y = top + Math.floor(i / 2) * rowH;
      const x0 = stage.width * (0.1 + col * 0.45);
      g.fillStyle = GUIDE;
      g.fillText(k, x0, y);
      g.fillStyle = col === 0 && i === 0 ? ACCENT : INK;
      g.fillText(v, x0 + (stage.preview ? 62 : 90), y);
    });
  }

  draw();
  stage.every(1600, () => {
    if (stage.preview) {
      current = (current + 1) % fonts.length;
      draw();
    }
  });

  stage.select('Font', {
    options: NAMES.map((n) => ({ label: n, value: NAMES.indexOf(n) })),
    value: 0,
    onChange: (v) => {
      current = v;
      draw();
    },
  });
  stage.text('Text', {
    value: text,
    onChange: (v) => {
      text = v || ' ';
      draw();
    },
  });
  return stage.dispose;
};

export default mount;
