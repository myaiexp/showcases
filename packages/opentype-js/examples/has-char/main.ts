// Font.hasChar for one string across every bundled font, as a grid of covered and missing characters
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const ALL: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Source Sans Pro', 'Vibur', 'Changa', 'Scheherazade', 'Jomhuria', 'Noto Emoji', 'Zycon', 'Ligature Test', 'CMAP 14 Test', 'Single Line Test'];
const STRINGS = ['Aé→ا漢😀☀', 'Hello 123', 'ÀÉÎÕÜ ñ ß', '☀☁🔒🕛'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'A filled cell means font.hasChar(char) is true: the cmap maps that code point to a real glyph.' });
  const g = stage.ctx;
  const names = stage.preview ? ALL.slice(0, 7) : ALL;
  const fonts = await Promise.all(names.map(async (n) => opentype.parse(await fontFile(n))));
  let text = STRINGS[0]!;

  function draw() {
    stage.clear();
    const chars = [...text].slice(0, 14);
    const labelW = stage.preview ? 80 : 120;
    const cell = Math.min(46, (stage.width - labelW - 8) / chars.length);
    const rowH = Math.min(stage.preview ? 22 : 28, (stage.height - 40) / fonts.length);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.font = `${Math.min(18, cell * 0.6)}px system-ui, sans-serif`;
    g.fillStyle = INK;
    chars.forEach((ch, i) => g.fillText(ch, labelW + i * cell + cell / 2, 16));
    g.textAlign = 'start';
    fonts.forEach((font, r) => {
      const y = 36 + r * rowH;
      g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
      g.fillStyle = GUIDE;
      g.fillText((font.getEnglishName('fontFamily') ?? names[r]!).slice(0, stage.preview ? 12 : 17), 8, y + rowH / 2);
      chars.forEach((ch, i) => {
        const has = font.hasChar(ch);
        g.fillStyle = has ? ACCENT : 'rgba(255,255,255,0.07)';
        g.fillRect(labelW + i * cell + 2, y + 2, cell - 4, rowH - 4);
      });
    });
  }

  draw();
  let n = 0;
  stage.every(1700, () => {
    if (!stage.preview) return;
    text = STRINGS[++n % STRINGS.length]!;
    draw();
  });
  stage.text('Characters', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
