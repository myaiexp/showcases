// stringToGlyphs turns U+1F590 plus a modifier into one SVG glyph through ccmp
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE } from '../../shared/stage.ts';

const HAND = '\u{1F590}';
const TONES = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each hand is two code points (hand + modifier) but one glyph: the glyph count under it shows the ligature at work.' });
  const font = opentype.parse(await fontFile('SVG Glyphs Test'));
  let tone = 0;

  // Decode every glyph the strings can reach before drawing anything.
  const strings = TONES.map((t) => HAND + t);
  const glyphs = strings.map((s) => font.stringToGlyphs(s));
  await Promise.all(glyphs.flat().map((g) => font.svgImages.getAsync(g.index)));
  if (stage.disposed) return stage.dispose;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / 6.4, stage.height * 0.5);
    TONES.forEach((t, i) => {
      const text = HAND + t;
      const x = (stage.width - size * 6) / 2 + i * size;
      const lift = i === tone ? size * 0.12 : 0;
      font.getPath(text, x, stage.height * 0.55 - lift, size).draw(c);
      if (i === tone) {
        c.strokeStyle = ACCENT;
        c.lineWidth = 2;
        c.strokeRect(x + size * 0.05, stage.height * 0.55 - size * 0.9 - lift, size * 0.9, size * 1.1);
      }
    });
    c.fillStyle = GUIDE;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    const g = glyphs[tone]!;
    c.fillText(`${[...strings[tone]!].length} code point${tone === 0 ? '' : 's'} -> ${g.length} glyph${g.length === 1 ? '' : 's'}: ${g.map((x) => x.name).join(' + ')}`, stage.width / 2, stage.height - 22);
  };

  render();
  if (stage.preview) stage.every(900, (i) => ((tone = (i + 1) % TONES.length), render()));
  stage.select('Modifier', {
    options: TONES.map((t, i) => ({ value: i, label: i === 0 ? 'none' : `U+${t.codePointAt(0)!.toString(16).toUpperCase()}` })),
    value: tone,
    onChange: (v) => ((tone = v), render()),
  });
  return stage.dispose;
};

export default mount;
