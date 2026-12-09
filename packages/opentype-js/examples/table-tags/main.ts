// Which tables each bundled font parsed into font.tables, as a grid
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { FONTS, fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 520, hint: 'font.tables holds a key for every table opentype.js parsed (os2, head, gpos, fvar, svg …). Outlines (glyf, CFF) and kern land elsewhere.' });
  const g = stage.ctx;
  const all = Object.keys(FONTS) as FontName[];
  const names = stage.preview ? all.slice(0, 8) : all;
  const fonts = await Promise.all(names.map(async (n) => opentype.parse(await fontFile(n))));

  // The columns: every table key any of these fonts has, in order of how many fonts have it.
  const tally = new Map<string, number>();
  for (const f of fonts) for (const tag of Object.keys(f.tables)) tally.set(tag, (tally.get(tag) ?? 0) + 1);
  const tags = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, stage.preview ? 12 : 24);

  function draw(hot: number) {
    stage.clear();
    const left = stage.preview ? 78 : 130;
    const top = stage.preview ? 36 : 60;
    const cw = (stage.width - left - 6) / tags.length;
    const rh = Math.min(26, (stage.height - top - 6) / fonts.length);
    g.font = `${stage.preview ? 8 : 11}px ui-monospace, monospace`;
    tags.forEach((tag, c) => {
      g.save();
      g.translate(left + c * cw + cw / 2, top - 6);
      g.rotate(-Math.PI / 3);
      g.fillStyle = GUIDE;
      g.fillText(tag, 0, 0);
      g.restore();
    });
    fonts.forEach((font, r) => {
      const y = top + r * rh;
      if (r === hot) {
        g.fillStyle = 'rgba(255,200,87,0.12)';
        g.fillRect(0, y, stage.width, rh);
      }
      g.fillStyle = r === hot ? ACCENT : INK;
      g.fillText((font.getEnglishName('fontFamily') ?? names[r]!).slice(0, stage.preview ? 11 : 20), 6, y + rh / 2 + 3);
      tags.forEach((tag, c) => {
        const has = tag in font.tables;
        g.fillStyle = has ? (r === hot ? ACCENT : INK) : '#2c3340';
        g.beginPath();
        g.arc(left + c * cw + cw / 2, y + rh / 2, has ? Math.min(cw, rh) * 0.28 : 1.5, 0, Math.PI * 2);
        g.fill();
      });
    });
  }

  draw(-1);
  if (stage.preview) {
    let n = 0;
    stage.every(500, () => draw(++n % fonts.length));
  }
  return stage.dispose;
};

export default mount;
