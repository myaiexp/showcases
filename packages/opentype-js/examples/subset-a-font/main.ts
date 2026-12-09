// Only the glyphs a phrase needs are copied from Roboto Black into a new Font, saved and weighed against the original
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const PHRASES = ['Hello', 'Subset me', 'Tiny font', 'Roboto'];
let faceId = 0;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type a phrase: only its distinct characters go in the new font, and the HTML line below is set in those bytes.' });
  const g = stage.ctx;
  const bytes = await fontFile('Roboto Black');
  const roboto = opentype.parse(bytes);

  let face: FontFace | null = null;
  stage.onDispose(() => face && document.fonts.delete(face));

  const line = document.createElement('div');
  line.style.cssText = `position:absolute;left:0;right:0;bottom:${stage.preview ? 8 : 16}px;text-align:center;font-size:${stage.preview ? 26 : 44}px;color:${ACCENT};white-space:nowrap;overflow:hidden`;
  stage.pane.append(line);

  async function rebuild(phrase: string) {
    // .notdef plus one copied glyph for each distinct character of the phrase.
    const glyphs = [roboto.glyphs.get(0)];
    const chars = [...new Set(phrase)];
    for (const ch of chars) glyphs.push(roboto.charToGlyph(ch));
    const subset = new opentype.Font({
      familyName: 'RobotoSubset',
      styleName: 'Black',
      unitsPerEm: roboto.unitsPerEm,
      ascender: roboto.ascender,
      descender: roboto.descender,
      glyphs: glyphs.map((src, i) =>
        new opentype.Glyph({ name: i ? chars[i - 1] : '.notdef', unicode: i ? chars[i - 1]!.codePointAt(0) : undefined, advanceWidth: src.advanceWidth, path: src.path, index: i }),
      ),
    });
    subset.kerningPairs = {};
    const out = subset.toArrayBuffer();

    stage.clear();
    const size = Math.min(stage.height * 0.3, (stage.width * 0.86) / Math.max(1, subset.getAdvanceWidth(phrase, 1)));
    {
      const p = subset.getPath(phrase, (stage.width - subset.getAdvanceWidth(phrase, size)) / 2, stage.height * 0.36, size);
      p.fill = INK;
      p.draw(g);
    }
    const top = stage.height * 0.5;
    g.textBaseline = 'middle';
    g.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    [['Roboto Black', bytes.byteLength, INK, `${roboto.glyphs.length} glyphs`], ['subset', out.byteLength, ACCENT, `${glyphs.length} glyphs`]].forEach(([label, n, color, count], i) => {
      const y = top + i * (stage.preview ? 22 : 28);
      const w = (stage.width * 0.55 * (n as number)) / bytes.byteLength;
      g.fillStyle = color as string;
      g.fillRect(14, y - 5, Math.max(2, w), 10);
      g.fillStyle = GUIDE;
      g.fillText(`${label}  ${((n as number) / 1024).toFixed(1)} KB · ${count}`, 14 + Math.max(2, w) + 8, y);
    });

    // The subset as a web font, so the HTML line can use it.
    const family = `otjs-subset-a-font-${++faceId}`;
    const next = new FontFace(family, out);
    await next.load();
    document.fonts.add(next);
    if (face) document.fonts.delete(face);
    face = next;
    line.style.fontFamily = `'${next.family}', sans-serif`;
    line.textContent = phrase;
  }

  let phrase = PHRASES[0]!;
  await rebuild(phrase);
  let n = 0;
  stage.every(1800, () => {
    if (!stage.preview) return;
    phrase = PHRASES[++n % PHRASES.length]!;
    void rebuild(phrase);
  });
  stage.text('Phrase', { value: phrase, onChange: (v) => { phrase = v || ' '; void rebuild(phrase); } });
  return stage.dispose;
};

export default mount;
