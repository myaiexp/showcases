// FIGlet layout modes: full, fitted and smushed horizontal layouts compared on the same word
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const LAYOUTS = ['full', 'fitted', 'smushed'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'full keeps every cell; fitted pulls letters together until they touch; smushed lets them overlap by the FIGlet rules.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  // The font asks for 'smushed' by default and carries the equal-character rule, so overlaps can happen.
  const rows = stage.preview ? 5 : 7;
  t.figFont(t.parseFigFont('block', blockFont({ rows, cols: stage.preview ? 5 : 8, layout: 'smushed' })));

  let word = 'BOOM';
  stage.text('Word', { value: word, onChange: (v) => (word = v || ' '), size: 12 });

  t.draw(() => {
    t.background(8, 10, 26);
    const { cols } = t.grid!;
    const step = rows + 2;
    const topRow = -Math.floor((step * 3) / 2);
    LAYOUTS.forEach((layout, i) => {
      const row = topRow + i * step;
      t.charColor(120, 140, 190);
      t.print(`${layout}`, 1 - Math.floor(cols / 2), row, { markup: false });
      t.charColor(255, 210, 120);
      t.figTextAlign('center');
      t.figText(word, 0, row + 1 + Math.floor(rows / 2), { horizontalLayout: layout });
    });
  });

  return stage.dispose;
};

export default mount;
