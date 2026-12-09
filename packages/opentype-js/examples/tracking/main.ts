// The tracking render option, in thousandths of an em: one word at several settings
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'tracking is designers\' unit: 100 means 0.1 em, so the gap scales with the font size. The slider moves the amber row.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'TRACKING';
  let tracking = 200;

  function draw() {
    stage.clear();
    const rows = [-50, 0, 100, tracking];
    const size = Math.min(stage.height / 5.2, (stage.width * 0.8) / font.getAdvanceWidth(text, 1, { tracking: 400 }));
    rows.forEach((value, i) => {
      const options = { tracking: value };
      const y = stage.height * 0.12 + (i + 0.8) * (stage.height * 0.22);
      const x = (stage.width - font.getAdvanceWidth(text, size, options)) / 2;
      const path = font.getPath(text, x, y, size, options);
      path.fill = i === 3 ? ACCENT : INK;
      path.draw(g);
      if (stage.preview) return;
      g.font = '11px ui-monospace, monospace';
      g.fillStyle = GUIDE;
      g.fillText(`tracking ${value.toFixed(0)}`, 8, y - size * 0.45);
      g.fillText(`${((value / 1000) * size).toFixed(1)}px gap`, 8, y - size * 0.45 + 13);
    });
    if (stage.preview) {
      g.font = '10px ui-monospace, monospace';
      g.fillStyle = ACCENT;
      g.textAlign = 'right';
      g.fillText(`tracking ${tracking.toFixed(0)}`, stage.width - 8, 14);
      g.textAlign = 'start';
    }
  }

  if (stage.preview) {
    stage.frame((t) => {
      tracking = 250 + 250 * Math.sin(t / 800);
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    stage.slider('tracking', { min: -100, max: 800, step: 10, value: tracking, onInput: (v) => { tracking = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
