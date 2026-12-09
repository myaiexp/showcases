// os2.sxHeight and sCapHeight as guide lines across fonts, scaled to one size so the proportions compare
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Source Sans Pro', 'Changa', 'Scheherazade', 'Jomhuria'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'At the same pixel size the cap-height (amber) and x-height (cyan) differ from font to font; both come straight from the OS/2 table.' });
  const g = stage.ctx;
  const names = stage.preview ? NAMES.slice(0, 5) : NAMES;
  const fonts = await Promise.all(names.map(async (n) => opentype.parse(await fontFile(n))));
  let size = 90;
  let text = 'Hx';

  function draw() {
    stage.clear();
    const col = stage.width / fonts.length;
    const px = Math.min(size, col * 0.95 / Math.max(0.5, ...fonts.map((f) => f.getAdvanceWidth(text, 1))));
    const baseline = stage.height * 0.6;
    g.lineWidth = 1;
    fonts.forEach((font, i) => {
      const os2 = font.tables.os2 as { sxHeight: number; sCapHeight: number };
      const s = px / font.unitsPerEm;
      const x = i * col + (col - font.getAdvanceWidth(text, px)) / 2;
      const p = font.getPath(text, x, baseline, px);
      p.fill = INK;
      p.draw(g);
      for (const [h, color] of [[os2.sCapHeight, ACCENT], [os2.sxHeight, GUIDE]] as const) {
        g.strokeStyle = color;
        g.beginPath();
        g.moveTo(i * col + 2, baseline - h * s);
        g.lineTo((i + 1) * col - 2, baseline - h * s);
        g.stroke();
      }
      g.fillStyle = INK;
      g.font = `${stage.preview ? 8 : 10}px ui-monospace, monospace`;
      g.textAlign = 'center';
      g.fillText((font.getEnglishName('fontFamily') ?? '').slice(0, stage.preview ? 8 : 12), i * col + col / 2, stage.height - 26);
      g.fillStyle = ACCENT;
      g.fillText(`cap ${os2.sCapHeight}`, i * col + col / 2, stage.height - 14);
      g.fillStyle = GUIDE;
      g.fillText(`x ${os2.sxHeight}`, i * col + col / 2, stage.height - 3);
      g.textAlign = 'start';
    });
    g.strokeStyle = 'rgba(255,255,255,0.3)';
    g.beginPath();
    g.moveTo(0, baseline);
    g.lineTo(stage.width, baseline);
    g.stroke();
  }

  if (stage.preview) {
    stage.frame((t) => {
      size = 64 + 20 * Math.sin(t / 900);
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || 'x'; draw(); } });
    stage.slider('Font size', { min: 30, max: 200, step: 1, value: size, onInput: (v) => { size = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
