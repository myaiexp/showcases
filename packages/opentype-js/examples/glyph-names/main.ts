// Font.nameToGlyph and glyphIndexToName look glyphs up by name and back, where the post table keeps names
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES = ['ampersand', 'Aring', 'fi', 'germandbls', 'eacute', 'at', 'dollar', 'Euro', 'zero', 'Zcaron'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Changa\'s post table lists a name for every glyph. Roboto and Fira Sans, whose post table has none, answer -1.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Changa'));
  let name = NAMES[0]!;

  function draw() {
    stage.clear();
    // Name to glyph, then index back to name: the round trip the two calls make.
    const index = font.nameToGlyphIndex(name);
    const glyph = font.nameToGlyph(name);
    const back = font.glyphIndexToName(index);

    const size = Math.min(stage.height * 0.6, 220);
    const x = stage.width * 0.28 - (glyph.advanceWidth * size) / font.unitsPerEm / 2;
    const y = stage.height * 0.65;
    const p = glyph.getPath(x, y, size);
    p.fill = INK;
    p.draw(g);

    g.textBaseline = 'alphabetic';
    const fs = stage.preview ? 11 : 15;
    g.font = `${fs}px ui-monospace, monospace`;
    const left = stage.width * 0.52;
    const lines: [string, string][] = [
      ['nameToGlyphIndex', `('${name}') = ${index}`],
      ['glyphIndexToName', `(${index}) = '${back}'`],
      ['glyph.unicode', glyph.unicode === undefined ? 'none' : `U+${glyph.unicode.toString(16).toUpperCase().padStart(4, '0')}`],
      ['advanceWidth', String(glyph.advanceWidth)],
    ];
    lines.forEach(([k, v], i) => {
      g.fillStyle = GUIDE;
      g.fillText(k, left, stage.height * 0.3 + i * fs * 2.2);
      g.fillStyle = i < 2 ? ACCENT : INK;
      g.fillText(v, left, stage.height * 0.3 + i * fs * 2.2 + fs * 1.1);
    });
  }

  draw();
  let n = 0;
  stage.every(1300, () => {
    if (!stage.preview) return;
    name = NAMES[++n % NAMES.length]!;
    draw();
  });
  stage.select('Name', { options: NAMES.map((v) => ({ label: v, value: v })), value: name, onChange: (v) => { name = v; draw(); } });
  stage.text('Or any glyph name', { value: name, onChange: (v) => { name = v; draw(); } });
  return stage.dispose;
};

export default mount;
