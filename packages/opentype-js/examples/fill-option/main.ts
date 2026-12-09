// The fill render option, per call: getPaths colours each call's glyphs, getPath's one Path stays black
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, GUIDE } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'fill is read per glyph (Glyph.getPath, Font.getPaths). Font.getPath merges the glyphs into one Path with its own fill, black.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let text = 'Fill me in';
  let colors = ['#ff6b6b', '#ffd166', '#5ad1ff'];
  let hue = 0;

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.22, (stage.width * 0.84) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    g.font = '12px ui-monospace, monospace';
    colors.forEach((fill, i) => {
      const y = stage.height * (0.25 + i * 0.25);
      // Same text, a different fill option on each call.
      const color = stage.preview ? `hsl(${(hue + i * 120) % 360} 85% 65%)` : fill;
      for (const path of font.getPaths(text, x, y, size, { fill: color })) path.draw(g);
      g.fillStyle = GUIDE;
      g.fillText(`getPaths(…, { fill: '${color}' })`, 10, y - size * 0.8);
    });
    const merged = font.getPath(text, 0, 0, size, { fill: 'tomato' });
    g.fillStyle = GUIDE;
    g.fillText(`getPath(…, { fill: 'tomato' }).fill === '${merged.fill}'`, 10, stage.height - 10);
  }

  if (stage.preview) {
    stage.frame((t) => {
      hue = t / 15;
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    colors.forEach((c, i) =>
      stage.color(`Call ${i + 1}`, { value: c, onInput: (v) => { colors = colors.map((o, j) => (j === i ? v : o)); draw(); } }),
    );
  }
  return stage.dispose;
};

export default mount;
