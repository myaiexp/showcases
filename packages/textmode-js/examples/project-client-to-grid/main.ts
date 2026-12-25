// Client to grid: projectClientToGrid() turns page pixels into centred cell coordinates
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The highlighted cell is found from raw clientX/clientY, not from t.mouse.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t);
  let cell = { x: Number.NEGATIVE_INFINITY, y: Number.NEGATIVE_INFINITY };

  // Any DOM event's clientX/clientY can be projected. Outside the grid both axes are -Infinity.
  t.canvas.addEventListener('mousemove', (e) => (cell = t.projectClientToGrid(e.clientX, e.clientY)), { signal: stage.signal });

  t.draw(() => {
    t.background(6, 8, 14);
    const { cols, rows } = t.grid!;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const gx = Math.floor(x - cols / 2);
        const gy = Math.floor(y - rows / 2);
        const hit = gx === Math.floor(cell.x) && gy === Math.floor(cell.y);
        t.char(hit ? '#' : '·');
        t.charColor(hit ? 255 : 30, hit ? 200 : 45, 80);
        t.push();
        t.translate(gx, gy);
        t.point();
        t.pop();
      }
    }
    stage.say(Number.isFinite(cell.x) ? `projectClientToGrid -> (${cell.x}, ${cell.y})` : 'outside the grid');
  });

  return stage.dispose;
};

export default mount;
