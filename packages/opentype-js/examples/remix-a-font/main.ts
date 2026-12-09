// A new Font built from glyphs copied out of two parsed fonts: Abril Fatface capitals, Fira Sans the rest
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['Remix Fonts', 'Hello World', 'Mixed Type', 'Two Sources'];
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Capitals come from Abril Fatface (accent), everything else from Fira Sans. Both have 1000 units per em, so paths copy over unscaled.' });
  const g = stage.ctx;
  const abril = opentype.parse(await fontFile('Abril Fatface'));
  const fira = opentype.parse(await fontFile('Fira Sans'));

  // Copy each glyph's path and advance into a fresh Glyph, from whichever font owns that character.
  const glyphs = [new opentype.Glyph({ name: '.notdef', advanceWidth: 600, path: new opentype.Path(), index: 0 })];
  for (const ch of CHARS) {
    const source = ch >= 'A' && ch <= 'Z' ? abril : fira;
    const from = source.charToGlyph(ch);
    glyphs.push(new opentype.Glyph({ name: from.name ?? ch, unicode: ch.charCodeAt(0), advanceWidth: from.advanceWidth, path: from.path, index: glyphs.length }));
  }
  const remix = new opentype.Font({ familyName: 'Remix', styleName: 'Regular', unitsPerEm: 1000, ascender: 1000, descender: -300, glyphs });
  remix.kerningPairs = {};

  let text = WORDS[0]!;
  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.3, (stage.width * 0.86) / remix.getAdvanceWidth(text, 1));
    const x = (stage.width - remix.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * 0.42;
    // One Path per glyph, so each can take its source's colour.
    remix.getPaths(text, x, baseline, size).forEach((p, i) => {
      const ch = text[i] ?? '';
      p.fill = ch >= 'A' && ch <= 'Z' ? ACCENT : INK;
      p.draw(g);
    });
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`remix: ${glyphs.length} glyphs copied from Abril Fatface and Fira Sans`, 12, stage.height - 40);
    const small = size * 0.45;
    {
      const p = abril.getPath(text, 12, stage.height - 8, small);
      p.fill = '#6b7280';
      p.draw(g);
    }
    {
      const p = fira.getPath(text, stage.width / 2, stage.height - 8, small);
      p.fill = '#6b7280';
      p.draw(g);
    }
  }

  draw();
  let n = 0;
  stage.every(1500, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
