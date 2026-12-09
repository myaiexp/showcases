// A crafted font written with toArrayBuffer and parsed straight back: glyph count, names and outlines compared
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { makeSampleFont, SAMPLE_CHARS } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['ROUND TRIP', 'OUT AND BACK', 'SAME GLYPHS', 'PARSE 2026'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both rows are drawn from different objects: the crafted Font above, the Font parsed from its saved bytes below.' });
  const g = stage.ctx;

  const crafted = makeSampleFont();
  const bytes = crafted.toArrayBuffer();
  const parsed = opentype.parse(bytes);

  // Compare glyph by glyph: the name, and every path command.
  let sameNames = 0;
  let samePaths = 0;
  for (let i = 0; i < crafted.glyphs.length; i++) {
    const a = crafted.glyphs.get(i);
    const b = parsed.glyphs.get(i);
    if (a.name === b.name) sameNames++;
    if (JSON.stringify(a.path.commands) === JSON.stringify(b.path.commands)) samePaths++;
  }
  const total = crafted.glyphs.length;

  let text = WORDS[0]!;
  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.22, (stage.width * 0.84) / crafted.getAdvanceWidth(text, 1));
    const x = (stage.width - crafted.getAdvanceWidth(text, size)) / 2;
    {
      const p = crafted.getPath(text, x, stage.height * 0.27, size);
      p.fill = INK;
      p.draw(g);
    }
    {
      const p = parsed.getPath(text, x, stage.height * 0.58, size);
      p.fill = ACCENT;
      p.draw(g);
    }

    g.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    g.textBaseline = 'alphabetic';
    g.fillStyle = INK;
    g.fillText('crafted', 10, stage.height * 0.27 - size * 0.7);
    g.fillStyle = ACCENT;
    g.fillText(`parsed back from ${bytes.byteLength.toLocaleString()} bytes`, 10, stage.height * 0.58 - size * 0.7);
    g.fillStyle = GUIDE;
    const rows = [
      `glyphs  ${crafted.glyphs.length} -> ${parsed.numGlyphs}`,
      `names   ${sameNames} / ${total} equal`,
      `paths   ${samePaths} / ${total} equal`,
      `chars   ${[...SAMPLE_CHARS].filter((c) => parsed.hasChar(c)).length} / ${SAMPLE_CHARS.length} mapped`,
    ];
    rows.forEach((r, i) => g.fillText(r, 10 + (stage.preview ? (i % 2) * 130 : (i % 2) * 220), stage.height - (stage.preview ? 26 : 38) + Math.floor(i / 2) * (stage.preview ? 14 : 18)));
  }

  draw();
  let n = 0;
  stage.every(1500, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v.toUpperCase() || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
