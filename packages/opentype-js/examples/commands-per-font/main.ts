// The count of each path command type for the same word in several fonts, as stacked bars
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Source Sans Pro', 'Abril Fatface', 'Roboto Black', 'Changa', 'Vibur'];
const TYPES = ['M', 'L', 'C', 'Q', 'Z'] as const;
const COLOR = { M: '#8b93a1', L: INK, C: ACCENT, Q: GUIDE, Z: '#ff7a7a' };
const WORDS = ['Handgloves', 'Quick brown fox', 'Sphinx', 'Gadget'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Counted on glyph.path.commands of every glyph in the word. CFF fonts (top three) write C, TrueType fonts (bottom three) write Q.' });
  const g = stage.ctx;
  const fonts = await Promise.all(NAMES.map(async (n) => ({ name: n, font: opentype.parse(await fontFile(n)) })));
  let text = WORDS[0]!;
  let grow = 1;

  function count(font: opentype.Font) {
    const c = { M: 0, L: 0, C: 0, Q: 0, Z: 0 };
    for (const glyph of font.stringToGlyphs(text)) for (const cmd of glyph.path.commands) c[cmd.type]++;
    return c;
  }

  function draw() {
    stage.clear();
    const counts = fonts.map((f) => count(f.font));
    const max = Math.max(...counts.map((c) => TYPES.reduce((a, t) => a + c[t], 0)));
    const left = stage.preview ? 92 : 130;
    const rowH = (stage.height - 34) / fonts.length;
    g.textBaseline = 'middle';
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    fonts.forEach((f, i) => {
      const y = 8 + i * rowH + rowH / 2;
      g.fillStyle = INK;
      g.fillText(f.name, 8, y);
      let x = left;
      for (const type of TYPES) {
        const w = ((stage.width - left - 40) * counts[i]![type] * grow) / max;
        g.fillStyle = COLOR[type];
        g.fillRect(x, y - rowH * 0.3, w, rowH * 0.6);
        x += w;
      }
      g.fillStyle = GUIDE;
      g.fillText(String(TYPES.reduce((a, t) => a + counts[i]![t], 0)), x + 6, y);
    });
    TYPES.forEach((t, i) => {
      g.fillStyle = COLOR[t];
      g.fillText(`■ ${t}`, left + i * 44, stage.height - 12);
    });
    g.fillStyle = GUIDE;
    g.fillText(`'${text}'`, stage.width - 130, stage.height - 12);
    g.textBaseline = 'alphabetic';
  }

  draw();
  if (stage.preview) {
    let n = 0;
    let start = 0;
    stage.frame((t) => {
      if (t - start > 2600) {
        start = t;
        text = WORDS[++n % WORDS.length]!;
      }
      grow = Math.min(1, (t - start) / 700);
      draw();
    });
  }
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
