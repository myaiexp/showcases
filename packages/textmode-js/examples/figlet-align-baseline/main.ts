// FIGlet alignment and baseline: figTextAlign() and figTextBaseline() decide which point of the banner sits at (col, row)
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const ALIGNS = ['left', 'center', 'right'] as const;
const BASELINES = ['top', 'center', 'bottom', 'baseline'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The crosshair is the (col, row) given to figText(); the banner is placed relative to it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  t.figFont(t.parseFigFont('block', blockFont({ rows: stage.preview ? 5 : 7, cols: stage.preview ? 5 : 8 })));

  let align: (typeof ALIGNS)[number] = 'center';
  let baseline: (typeof BASELINES)[number] = 'center';
  stage.select('figTextAlign', { options: ALIGNS.map((a) => ({ value: a, label: a })), value: align, onChange: (v) => (align = v) });
  stage.select('figTextBaseline', { options: BASELINES.map((b) => ({ value: b, label: b })), value: baseline, onChange: (v) => (baseline = v) });
  if (stage.preview) {
    stage.every(900, (i) => {
      align = ALIGNS[i % 3]!;
      baseline = BASELINES[Math.floor(i / 3) % 4]!;
    });
  }

  t.draw(() => {
    t.background(8, 10, 26);
    const { cols, rows } = t.grid!;
    // Guide lines through the anchor, the centre cell: figText() uses centred coordinates like the rest of the API.
    t.char('-');
    t.charColor(80, 110, 170);
    t.rect(cols, 1);
    t.char('|');
    t.rect(1, rows);
    t.char('+');
    t.charColor(255, 90, 90);
    t.point();
    t.figTextAlign(align);
    t.figTextBaseline(baseline);
    t.charColor(255, 210, 120);
    t.figText('FIG', 0, 0);
    stage.say(`align ${align}, baseline ${baseline}`);
  });

  return stage.dispose;
};

export default mount;
