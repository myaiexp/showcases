// An outline revealed by stroking the first n commands of a getPath result, then filled once complete
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['Outline', 'Draw on', 'Ink', 'Trace'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A new Path takes the first n commands of the text path: stroked while n grows, filled when all of them are in.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let text = WORDS[0]!;
  let progress = 0;
  let auto = true;

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.42, (stage.width * 0.88) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const full = font.getPath(text, x, stage.height * 0.58, size);
    const n = Math.round(full.commands.length * progress);

    const partial = new opentype.Path();
    partial.commands = full.commands.slice(0, n);
    const done = n >= full.commands.length;
    partial.fill = done ? INK : null;
    partial.stroke = done ? null : ACCENT;
    partial.strokeWidth = 2;
    partial.draw(g);

    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`first ${n} of ${full.commands.length} commands`, 12, stage.height - 12);
  }

  if (stage.preview) {
    let start = 0;
    let n = 0;
    stage.frame((t) => {
      const cycle = (t - start) / 4200;
      progress = Math.min(1, cycle / 0.7);
      if (cycle > 1) {
        start = t;
        text = WORDS[++n % WORDS.length]!;
      }
      draw();
    });
  } else {
    stage.frame((t) => {
      if (auto) progress = (t % 5000) / 3500;
      progress = Math.min(1, progress);
      draw();
    });
    stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
    stage.slider('Commands drawn', { min: 0, max: 1, step: 0.005, value: 0, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => { auto = false; progress = v; } });
    stage.toggle('Auto', { checked: true, onChange: (v) => { auto = v; } });
  }
  return stage.dispose;
};

export default mount;
