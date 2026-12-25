// FIGlet cell colours: static colours and per-cell resolver callbacks for charColor and cellColor
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

// Hue, saturation and lightness (degrees, percent) to an [r, g, b] array, which figText accepts.
function hsl(h: number, s: number, l: number): [number, number, number] {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number): number => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The callback runs for every drawn cell and gets its position, its letter and the part of the letter it belongs to.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  t.figFont(t.parseFigFont('block', blockFont({ rows: stage.preview ? 5 : 7, cols: stage.preview ? 5 : 8 })));
  t.figTextAlign('center');
  t.figTextBaseline('center');

  let mode: 'rainbow' | 'letters' | 'static' = 'rainbow';
  stage.select('charColor', {
    options: [{ value: 'rainbow' as const, label: 'rainbow by column' }, { value: 'letters' as const, label: 'by input letter' }, { value: 'static' as const, label: 'one static colour' }],
    value: mode,
    onChange: (v) => (mode = v),
  });
  if (stage.preview) stage.every(2200, (i) => (mode = (['rainbow', 'letters', 'static'] as const)[i % 3]!));

  t.draw(() => {
    t.background(8, 10, 26);
    t.figText('COLOR', 0, 0, {
      charColor:
        mode === 'static'
          ? [255, 200, 50]
          : mode === 'rainbow'
            ? (cell) => hsl((cell.col * 12 + t.frameCount * 3) % 360, 85, 60)
            : (cell) => hsl(cell.inputIndex * 70, 85, 60),
      // Stripes in the cell colour, chosen from the row inside the banner.
      cellColor: (cell) => (cell.row % 2 ? [24, 10, 44] : [10, 8, 28]),
    });
  });

  return stage.dispose;
};

export default mount;
