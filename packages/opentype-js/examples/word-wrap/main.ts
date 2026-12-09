// A paragraph laid out line by line by measuring words with Font.getAdvanceWidth, inside a movable margin
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const TEXT = 'Typography is the craft of arranging letters so that the text is readable, legible and a pleasure to look at. Every line here was broken by measuring one word at a time.';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Words are added to a line until getAdvanceWidth says the next one would cross the margin.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Source Sans Pro'));
  const size = stage.preview ? 15 : 22;
  let maxWidth = stage.width * 0.8;

  function draw() {
    stage.clear();
    const lines: string[] = [];
    let line = '';
    for (const word of TEXT.split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && font.getAdvanceWidth(candidate, size) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    lines.push(line);

    const lineHeight = size * 1.35;
    const left = (stage.width - maxWidth) / 2;
    const top = Math.max(size + 4, (stage.height - lines.length * lineHeight) / 2 + size);
    g.strokeStyle = GUIDE;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(left + maxWidth, 0);
    g.lineTo(left + maxWidth, stage.height);
    g.stroke();
    g.setLineDash([]);
    lines.forEach((l, i) => {
      const p = font.getPath(l, left, top + i * lineHeight, size);
      p.fill = INK;
      p.draw(g);
    });
    g.fillStyle = ACCENT;
    g.font = '12px ui-monospace, monospace';
    g.fillText(`${lines.length} lines at ${maxWidth.toFixed(0)}px`, 10, stage.height - 10);
  }

  if (stage.preview) {
    stage.frame((t) => {
      maxWidth = stage.width * (0.62 + 0.28 * Math.sin(t / 1200));
      draw();
    });
  } else {
    draw();
    stage.slider('Width', { min: 120, max: stage.width - 20, step: 1, value: maxWidth, onInput: (v) => { maxWidth = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
