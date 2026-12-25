// Measuring FIGlet text: figTextWidth(), figTextHeight() and figTextBounds() size a frame before drawing
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The frame is sized from the measurements alone, before the banner is drawn.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  t.figFont(t.parseFigFont('block', blockFont({ rows: stage.preview ? 5 : 7, cols: stage.preview ? 5 : 8 })));

  let text = 'FIT';
  let layout: 'full' | 'fitted' | 'smushed' = 'fitted';
  stage.text('Text', { value: text, onChange: (v) => (text = v || ' '), size: 12 });
  stage.select('horizontalLayout', {
    options: (['full', 'fitted', 'smushed'] as const).map((l) => ({ value: l, label: l })),
    value: layout,
    onChange: (v) => (layout = v),
  });
  if (stage.preview) stage.every(1200, (i) => {
    layout = (['full', 'fitted', 'smushed'] as const)[i % 3]!;
    text = ['FIT', 'WIDE', 'MIM'][Math.floor(i / 3) % 3]!;
  });

  t.draw(() => {
    t.background(8, 10, 26);
    const opts = { horizontalLayout: layout };
    const w = t.figTextWidth(text, opts);
    const h = t.figTextHeight(text, opts);
    const bounds = t.figTextBounds(text, opts);
    // Top-left of the banner so that it is centred on the grid's middle cell.
    const left = -Math.floor(w / 2);
    const top = -Math.floor(h / 2);
    t.push();
    t.translate(left + w / 2, top + h / 2);
    t.char('.');
    t.charColor(255, 90, 140);
    t.cellColor(30, 14, 36);
    t.rect(w + 2, h + 2);
    t.pop();
    t.figTextAlign('left');
    t.figTextBaseline('top');
    t.charColor(255, 210, 120);
    t.cellColor(0, 0, 0, 0);
    t.figText(text, left, top, opts);
    stage.say(`width ${w}, height ${h}, bounds ${bounds.cols}x${bounds.rows}`);
  });

  return stage.dispose;
};

export default mount;
