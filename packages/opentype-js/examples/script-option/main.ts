// Arabic through Scheherazade: shaped joining forms beside unjoined letters, and the script option's (lack of) effect
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['السلام عليكم', 'مرحبا بالعالم', 'خط عربي', 'كتابة'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Joining (init, medi, fina) is applied from the text itself. script and language only pick which kerning table is read, so the outlines match.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Scheherazade'));
  let text = WORDS[0]!;
  let language = 'ARA ';

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.2, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const options = { script: 'arab', language };
    const shaped = font.getPath(text, 0, 0, size, options);
    const plain = font.getPath(text, 0, 0, size, { script: 'latn' });
    const same = shaped.toPathData({ flipY: false }) === plain.toPathData({ flipY: false });
    const width = font.getAdvanceWidth(text, size, options);
    const x = (stage.width - width) / 2;

    // Row 1: getPath with script 'arab'. The text is right-to-left, the pen still walks left to right
    // through the shaped glyph list.
    const p1 = font.getPath(text, x, stage.height * 0.27, size, options);
    p1.fill = ACCENT;
    p1.draw(g);

    // Row 2: every character through charToGlyph on its own: the isolated forms, no joining.
    const chars = [...text];
    const total = chars.reduce((a, ch) => a + font.charToGlyph(ch).advanceWidth * (size / font.unitsPerEm), 0);
    let ux = (stage.width + total) / 2;
    chars.forEach((ch) => {
      const glyph = font.charToGlyph(ch);
      const adv = glyph.advanceWidth * (size / font.unitsPerEm);
      ux -= adv;
      const p = glyph.getPath(ux, stage.height * 0.6, size);
      p.fill = INK;
      p.draw(g);
    });
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.fillStyle = ACCENT;
    g.fillText(`getPath, script 'arab', language '${language}': ${font.stringToGlyphs(text).length} glyphs`, 10, stage.height * 0.27 - size * 0.9);
    g.fillStyle = INK;
    g.fillText(`charToGlyph per letter: ${chars.length} glyphs, unjoined`, 10, stage.height * 0.6 - size * 0.9);
    g.fillStyle = GUIDE;
    g.fillText(`script 'latn' gives identical outlines: ${same}`, 10, stage.height - 12);
  }

  draw();
  let n = 0;
  stage.every(1700, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  stage.select('language', { options: [['ARA ', 'Arabic'], ['URD ', 'Urdu'], ['FAR ', 'Farsi']].map(([v, l]) => ({ label: l!, value: v! })), value: language, onChange: (v) => { language = v; draw(); } });
  return stage.dispose;
};

export default mount;
