// Font.charToGlyph for each character: covered ones get their glyph, missing ones the .notdef at index 0
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const STRINGS = ['Aé→★漢', 'Ça va ✓', 'π≈3.14 ☺', 'Ünï 日本'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each character on top is what you typed (system font); below it, the glyph this Fira Sans maps it to.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let text = STRINGS[0]!;

  function draw() {
    stage.clear();
    const chars = [...text].slice(0, 12);
    const cell = Math.min(80, (stage.width - 16) / chars.length);
    const left = (stage.width - cell * chars.length) / 2;
    chars.forEach((ch, i) => {
      const cx = left + i * cell;
      const glyph = font.charToGlyph(ch);
      const missing = glyph.index === 0;
      g.fillStyle = GUIDE;
      g.font = `${cell * 0.4}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillText(ch, cx + cell / 2, stage.height * 0.22);
      g.strokeStyle = missing ? ACCENT : GUIDE;
      g.globalAlpha = 0.5;
      g.strokeRect(cx + 2, stage.height * 0.3, cell - 4, cell * 1.3);
      g.globalAlpha = 1;
      const size = cell * 0.7;
      const p = glyph.getPath(cx + (cell - glyph.advanceWidth * size / font.unitsPerEm) / 2, stage.height * 0.3 + cell * 0.95, size);
      p.fill = missing ? ACCENT : INK;
      p.draw(g);
      g.font = `${stage.preview ? 9 : 11}px ui-monospace, monospace`;
      g.fillStyle = missing ? ACCENT : INK;
      g.fillText(missing ? (stage.preview ? '#0' : '.notdef') : `#${glyph.index}`, cx + cell / 2, stage.height * 0.3 + cell * 1.3 + 16);
      g.fillStyle = GUIDE;
      if (!stage.preview) g.fillText(`hasChar ${font.hasChar(ch)}`, cx + cell / 2, stage.height * 0.3 + cell * 1.3 + 30);
    });
    g.textAlign = 'start';
  }

  draw();
  let n = 0;
  stage.every(1700, () => {
    if (!stage.preview) return;
    text = STRINGS[++n % STRINGS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
