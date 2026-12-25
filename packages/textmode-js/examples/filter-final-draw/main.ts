// Global filters and finalDraw: normal filters run first, finalDraw filters run last, just before presentation
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const OPTIONS = ['none', 'grayscale', 'invert', 'sepia', 'pixelate'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Swap the two and compare: the order of the passes changes the result.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let normal: (typeof OPTIONS)[number] = 'grayscale';
  let last: (typeof OPTIONS)[number] = 'invert';
  const opts = OPTIONS.map((o) => ({ value: o, label: o }));
  stage.select('draw() filter', { options: opts, value: normal, onChange: (v) => (normal = v) });
  stage.select('finalDraw() filter', { options: opts, value: last, onChange: (v) => (last = v) });
  if (stage.preview) stage.every(1500, (i) => ([normal, last] = i % 2 ? ['grayscale', 'sepia'] : ['sepia', 'invert']));

  // A colourful moving scene for the filter to work on.
  const scene = (): void => {
    t.background(12, 16, 40);
    const { cols, rows } = t.grid!;
    t.char("#");
    t.charColor(255, 210, 120);
    t.cellColor(90, 30, 60);
    t.rect(cols * 0.5, rows * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = t.secs * (0.8 + i * 0.3) + i * 2.1;
      t.push();
      t.translate(Math.cos(a) * cols * 0.28, Math.sin(a) * rows * 0.3);
      t.char("@*o"[i]!);
      t.charColor([90, 255, 160][(i + 1) % 3]!, [255, 120, 200][i]!, [255, 90, 120][(i + 2) % 3]!);
      t.cellColor(10, 40 + i * 30, 90);
      t.ellipse(rows * 0.22, rows * 0.22);
      t.pop();
    }
  };

  t.draw(() => {
    scene();
    // Queued on the composited scene, after every visible layer is blended.
    if (normal !== 'none') t.filter(normal);
    stage.say(`draw: ${normal}, then finalDraw: ${last}`);
  });

  // finalDraw() runs after the normal global queue, on the final output.
  t.finalDraw(() => {
    if (last !== 'none') t.filter(last);
  });

  return stage.dispose;
};

export default mount;
