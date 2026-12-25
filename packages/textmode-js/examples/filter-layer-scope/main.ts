// Layer-scoped filters: grayscale in draw() and invert in postDraw() touch one layer, never the base
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The base layer stays in colour; only the panel layer is filtered before it is composited.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  const panel = t.layers.add();
  let gray = true;
  let invert = true;
  stage.toggle('grayscale in draw()', { checked: true, onChange: (v) => (gray = v) });
  stage.toggle('invert in postDraw()', { checked: true, onChange: (v) => (invert = v) });
  if (stage.preview) stage.every(1400, (i) => {
    gray = i % 4 < 2;
    invert = i % 4 === 1 || i % 4 === 3;
  });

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

  t.draw(() => scene());

  panel.draw(() => {
    t.clear();
    const { cols, rows } = panel.grid!;
    t.translate(Math.sin(t.secs) * cols * 0.2, 0);
    t.char('%');
    t.charColor(255, 120, 60);
    t.cellColor(20, 90, 160);
    t.rect(cols * 0.32, rows * 0.5);
    // layer.filter() queues on this layer only, after it has been converted to characters.
    if (gray) panel.filter('grayscale');
  });
  // postDraw() runs after the filters queued in draw(), still before compositing.
  panel.postDraw(() => {
    if (invert) panel.filter('invert');
  });

  return stage.dispose;
};

export default mount;
