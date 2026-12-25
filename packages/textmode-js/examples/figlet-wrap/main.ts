// FIGlet wrapping and direction: wrap, maxCols and direction in FigTextOptions
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const WRAPS = ['none', 'word', 'char'] as const;
const DIRS = ['font', 'ltr', 'rtl'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'maxCols is the width, in cells, at which wrapping starts.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  t.figFont(t.parseFigFont('block', blockFont({ rows: stage.preview ? 4 : 6, cols: stage.preview ? 4 : 7 })));
  t.figTextBaseline('top');

  let wrap: (typeof WRAPS)[number] = 'word';
  let direction: (typeof DIRS)[number] = 'ltr';
  let maxCols = 30;
  stage.select('wrap', { options: WRAPS.map((w) => ({ value: w, label: w })), value: wrap, onChange: (v) => (wrap = v) });
  stage.select('direction', { options: DIRS.map((d) => ({ value: d, label: d })), value: direction, onChange: (v) => (direction = v) });
  stage.slider('maxCols', { min: 10, max: 60, step: 1, value: maxCols, onInput: (v) => (maxCols = v) });
  if (stage.preview) stage.every(2000, (i) => {
    wrap = WRAPS[(i + 1) % 3]!;
    direction = i % 4 === 3 ? 'rtl' : 'ltr';
  });

  t.draw(() => {
    t.background(8, 10, 26);
    if (stage.preview) maxCols = 18 + 12 * (0.5 + 0.5 * Math.sin(t.secs));
    t.figTextAlign(direction === 'rtl' ? 'right' : 'left');
    t.charColor(255, 210, 120);
    // Centred coordinates again: the top-left cell is (-cols/2, -rows/2).
    const x = Math.floor(t.grid!.cols / 2) - 1;
    t.figText('GO NOW', direction === 'rtl' ? x : -x, -Math.floor(t.grid!.rows / 2) + 1, { wrap, maxCols: Math.round(maxCols), direction });
    stage.say(`wrap: ${wrap}, maxCols: ${Math.round(maxCols)}, direction: ${direction}`);
  });

  return stage.dispose;
};

export default mount;
