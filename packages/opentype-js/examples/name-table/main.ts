// Every record in font.names for a font, as parsed from its name table
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Roboto Black', 'Fira Sans', 'Abril Fatface', 'Source Sans Pro', 'Changa', 'Scheherazade', 'Vibur', 'Noto Emoji'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'font.names is { windows, macintosh, unicode }: each platform maps a record name to { languageCode: text }.' });
  const g = stage.ctx;
  const fonts = await Promise.all(NAMES.map(async (n) => opentype.parse(await fontFile(n))));
  let current = 0;

  function draw() {
    stage.clear();
    const font = fonts[current]!;
    // Prefer the windows records (the only platform a re-saved font keeps), else whichever exists.
    const platform = (['windows', 'unicode', 'macintosh'] as const).find((p) => font.names[p]) ?? 'windows';
    const records = Object.entries(font.names[platform] ?? {});
    const fs = stage.preview ? 10.5 : 13;
    const rowH = stage.preview ? 14 : 20;
    g.font = `${fs}px ui-monospace, monospace`;
    g.textBaseline = 'middle';
    g.fillStyle = ACCENT;
    g.fillText(`${font.getEnglishName('fontFamily')} · names.${platform} · ${records.length} records`, 10, 14);
    const rows = Math.floor((stage.height - 30) / rowH);
    const col = stage.preview ? 98 : 150;
    const max = Math.floor((stage.width - col - 10) / (fs * 0.6));
    records.slice(0, rows).forEach(([key, langs], i) => {
      const y = 34 + i * rowH;
      const [lang, text] = Object.entries(langs)[0] ?? ['', ''];
      g.fillStyle = GUIDE;
      g.fillText(key, 10, y);
      g.fillStyle = INK;
      const flat = String(text).replace(/\s+/g, ' ').trim();
      g.fillText(`${flat.length > max ? `${flat.slice(0, max - 1)}…` : flat}${lang === 'en' ? '' : ` [${lang}]`}`, col, y);
    });
    g.textBaseline = 'alphabetic';
  }

  draw();
  stage.every(1900, () => {
    if (!stage.preview) return;
    current = (current + 1) % fonts.length;
    draw();
  });
  stage.select('Font', { options: NAMES.map((n, i) => ({ label: n, value: i })), value: 0, onChange: (v) => { current = v; draw(); } });
  return stage.dispose;
};

export default mount;
