// The letterSpacing render option, in ems: a line of text opened and closed
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'letterSpacing adds that many ems after every glyph, so 0.25 at 80px is 20px per gap. Negative values tighten.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Source Sans Pro'));
  let text = 'SPACING';
  let spacing = 0.1;

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.3, 90);
    const options = { letterSpacing: spacing };
    const width = font.getAdvanceWidth(text, size, options);
    const x = (stage.width - width) / 2;
    const y = stage.height * 0.55;
    const path = font.getPath(text, x, y, size, options);
    path.fill = INK;
    path.draw(g);
    // The width the text would have at letterSpacing 0, for reference.
    const base = font.getAdvanceWidth(text, size);
    g.strokeStyle = GUIDE;
    g.beginPath();
    g.moveTo((stage.width - base) / 2, y + 22);
    g.lineTo((stage.width + base) / 2, y + 22);
    g.stroke();
    g.strokeStyle = ACCENT;
    g.beginPath();
    g.moveTo(x, y + 32);
    g.lineTo(x + width, y + 32);
    g.stroke();
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = ACCENT;
    g.fillText(`letterSpacing: ${spacing.toFixed(2)} (${(spacing * size).toFixed(1)}px per gap)`, 12, stage.height - 12);
  }

  if (stage.preview) {
    stage.frame((t) => {
      spacing = 0.2 + 0.28 * Math.sin(t / 800);
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    stage.slider('letterSpacing (em)', { min: -0.1, max: 0.8, step: 0.01, value: spacing, onInput: (v) => { spacing = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
