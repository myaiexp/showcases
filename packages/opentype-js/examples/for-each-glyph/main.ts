// Font.forEachGlyph hands a callback each glyph with its x, y and size: here it draws advance boxes and origins
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['AVATAR', 'Typography', 'office', 'Tough'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The callback runs once per glyph after shaping: amber dots are the pen positions (kerning moves them), cyan boxes the advance widths.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = WORDS[0]!;
  let kerning = true;

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.4, (stage.width * 0.88) / font.getAdvanceWidth(text, 1));
    const x0 = (stage.width - font.getAdvanceWidth(text, size, { kerning })) / 2;
    const baseline = stage.height * 0.55;
    const scale = size / font.unitsPerEm;
    let count = 0;

    font.forEachGlyph(text, x0, baseline, size, { kerning }, (glyph, x, y, fontSize) => {
      count++;
      // One call per glyph: (x, y) is where its origin lands after shaping and kerning.
      const w = glyph.advanceWidth * scale;
      g.fillStyle = count % 2 ? 'rgba(90,209,255,0.12)' : 'rgba(90,209,255,0.22)';
      g.fillRect(x, y - font.ascender * scale, w, (font.ascender - font.descender) * scale);
      g.strokeStyle = GUIDE;
      g.strokeRect(x, y - font.ascender * scale, w, (font.ascender - font.descender) * scale);
      const path = glyph.getPath(x, y, fontSize);
      path.fill = INK;
      path.draw(g);
      g.fillStyle = ACCENT;
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    });
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`callback ran ${count} times · kerning ${kerning}`, 12, stage.height - 12);
  }

  draw();
  let n = 0;
  stage.every(1500, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    kerning = n % 4 !== 0;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  stage.toggle('Kerning', { checked: kerning, onChange: (v) => { kerning = v; draw(); } });
  return stage.dispose;
};

export default mount;
