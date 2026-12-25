// Bezier curve: bezierCurve() with two control points that follow the mouse
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the mouse: it drags the first control point, the second mirrors it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t);

  t.draw(() => {
    t.background(6, 8, 18);
    const { cols, rows } = t.grid!;
    // The mouse is -Infinity outside the grid, so fall back to the centre.
    const mx = Number.isFinite(t.mouse.x) ? t.mouse.x : 0;
    const my = Number.isFinite(t.mouse.y) ? t.mouse.y : 0;
    const x1 = -cols * 0.4;
    const x2 = cols * 0.4;

    // Guide lines from each end to its control point.
    t.char('.');
    t.charColor(70, 90, 130);
    t.line(x1, 0, mx, my);
    t.line(x2, 0, -mx, -my);

    // Eight numbers: start, control 1, control 2, end.
    t.lineWeight(2);
    t.char('@');
    t.charColor(255, 190, 100);
    t.bezierCurve(x1, 0, mx, my, -mx, -my, x2, 0);

    for (const [x, y] of [[mx, my], [-mx, -my]] as const) {
      t.push();
      t.translate(x, y);
      t.char('O');
      t.charColor(120, 255, 200);
      t.point();
      t.pop();
    }
    t.lineWeight(1);
    void rows;
  });

  return stage.dispose;
};

export default mount;
