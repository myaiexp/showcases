// A font size computed from Font.getAdvanceWidth(text, 1) so every line fills a box exactly
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'getAdvanceWidth(line, 1) is the line\'s width at 1px, so boxWidth / that is the size that fills the box.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let lines = ['Fit', 'every line', 'to the box'];
  let box = stage.width * 0.7;

  function draw() {
    stage.clear();
    // The size that makes the advance width equal the box.
    const sizes = lines.map((line) => box / font.getAdvanceWidth(line, 1));
    const heights = sizes.map((s) => s * 0.9);
    const total = heights.reduce((a, b) => a + b, 0);
    const scaleDown = Math.min(1, (stage.height - 36) / total);
    const w = box * scaleDown;
    const left = (stage.width - w) / 2;
    let y = (stage.height - total * scaleDown) / 2;
    g.strokeStyle = GUIDE;
    g.setLineDash([5, 4]);
    g.strokeRect(left, y, w, total * scaleDown);
    g.setLineDash([]);
    lines.forEach((line, i) => {
      const size = sizes[i]! * scaleDown;
      y += heights[i]! * scaleDown;
      const p = font.getPath(line, left, y - size * 0.1, size);
      p.fill = i % 2 ? ACCENT : INK;
      p.draw(g);
    });
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`box ${w.toFixed(0)}px -> sizes ${sizes.map((s) => (s * scaleDown).toFixed(0)).join(', ')}px`, 10, stage.height - 10);
  }

  if (stage.preview) {
    stage.frame((t) => {
      box = stage.width * (0.55 + 0.3 * Math.sin(t / 900));
      draw();
    });
  } else {
    draw();
    stage.text('Lines (| separates)', { value: lines.join('|'), onChange: (v) => { lines = v.split('|').filter(Boolean); if (!lines.length) lines = [' ']; draw(); } });
    stage.slider('Box width', { min: 80, max: stage.width - 20, step: 1, value: box, onInput: (v) => { box = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
