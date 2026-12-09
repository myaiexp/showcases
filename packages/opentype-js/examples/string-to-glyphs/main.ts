// Font.stringToGlyphs as a row of glyph cells with names and indexes: ligatures shorten the list
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['office', 'fifty flight', 'affluent', 'shuffle'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Characters in, glyphs out: f + i is one f_i glyph in Fira Sans, so the list is shorter than the string.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let text = WORDS[0]!;

  function draw() {
    stage.clear();
    const fontSize = Math.min(stage.height * 0.25, (stage.width * 0.9) / font.getAdvanceWidth(text, 1));
    {
      const p = font.getPath(text, (stage.width - font.getAdvanceWidth(text, fontSize)) / 2, stage.height * 0.28, fontSize);
      p.fill = INK;
      p.draw(g);
    }

    // The glyph list: one cell per glyph with its own outline, name and index.
    const glyphs = font.stringToGlyphs(text);
    const cell = Math.max(stage.preview ? 26 : 40, Math.min(70, (stage.width - 20) / Math.max(1, glyphs.length)));
    const perRow = Math.floor((stage.width - 20) / cell);
    glyphs.forEach((glyph, i) => {
      const cx = 10 + (i % perRow) * cell;
      const cy = stage.height * 0.42 + Math.floor(i / perRow) * (cell + 18);
      const lig = (glyph.name ?? '').includes('_');
      g.strokeStyle = lig ? ACCENT : GUIDE;
      g.globalAlpha = 0.6;
      g.strokeRect(cx + 1, cy, cell - 2, cell);
      g.globalAlpha = 1;
      const p = glyph.getPath(cx + cell * 0.12, cy + cell * 0.72, cell * 0.6);
      p.fill = lig ? ACCENT : INK;
      p.draw(g);
      g.font = `${stage.preview ? 8 : 10}px ui-monospace, monospace`;
      g.fillStyle = lig ? ACCENT : GUIDE;
      g.fillText(`${glyph.name}`.slice(0, Math.floor(cell / 6)), cx + 3, cy + cell + 11);
    });
    g.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    g.fillStyle = INK;
    g.fillText(`${text.length} characters -> ${glyphs.length} glyphs`, 12, stage.height - 12);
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
