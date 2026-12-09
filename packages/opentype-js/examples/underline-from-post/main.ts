// post.underlinePosition and underlineThickness draw each font's own underline under its name
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Source Sans Pro', 'Changa', 'Scheherazade'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'underlinePosition is the centre of the line relative to the baseline (negative = below), underlineThickness its height, both in font units.' });
  const g = stage.ctx;
  const fonts = await Promise.all(NAMES.map(async (n) => opentype.parse(await fontFile(n))));
  let size = stage.preview ? 26 : 44;
  let reveal = 1;

  function draw() {
    stage.clear();
    const rowH = stage.height / fonts.length;
    g.font = '10px ui-monospace, monospace';
    fonts.forEach((font, i) => {
      const post = font.tables.post as { underlinePosition: number; underlineThickness: number };
      const label = font.getEnglishName('fontFamily') ?? '';
      const baseline = rowH * i + rowH * 0.66;
      const s = size / font.unitsPerEm;
      const w = font.getAdvanceWidth(label, size);
      const x = 14;
      const p = font.getPath(label, x, baseline, size);
      p.fill = INK;
      p.draw(g);
      // The underline: a rectangle centred post.underlinePosition below the baseline.
      const top = baseline - post.underlinePosition * s - (post.underlineThickness * s) / 2;
      g.fillStyle = ACCENT;
      g.fillRect(x, top, w * reveal, Math.max(1, post.underlineThickness * s));
      g.fillStyle = GUIDE;
      g.fillText(`${post.underlinePosition} / ${post.underlineThickness}`, Math.max(x + w + 10, stage.width - 90), baseline);
    });
  }

  if (stage.preview) {
    stage.frame((t) => {
      size = 24 + 4 * Math.sin(t / 900);
      reveal = Math.min(1, (t % 3000) / 1800);
      draw();
    });
  } else {
    draw();
    stage.slider('Font size', { min: 16, max: 70, step: 1, value: size, onInput: (v) => { size = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
