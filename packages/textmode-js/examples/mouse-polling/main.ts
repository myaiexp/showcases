// Mouse polling: t.mouse, t.pmouse, t.movedX/movedY and t.mouseIsPressed read inside draw()
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move and press over the canvas: the line joins the previous and current positions.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t, { drag: true });
  const history: { x: number; y: number }[] = [];

  t.draw(() => {
    t.background(0, 0, 10);
    // Outside the grid the coordinates are -Infinity, so check before drawing.
    if (!Number.isFinite(t.mouse.x) || !Number.isFinite(t.mouse.y)) {
      stage.say('mouse is outside the grid');
      return;
    }
    const { mouse, pmouse } = t;
    history.push({ x: mouse.x, y: mouse.y });
    if (history.length > 40) history.shift();
    t.char(',');
    t.charColor(50, 70, 130);
    for (let i = 1; i < history.length; i++) t.line(history[i - 1]!.x, history[i - 1]!.y, history[i]!.x, history[i]!.y);

    // pmouse is where the mouse was on the previous frame.
    t.char('.');
    t.charColor(120, 160, 255);
    t.line(pmouse.x, pmouse.y, mouse.x, mouse.y);

    t.push();
    t.translate(mouse.x, mouse.y);
    t.char(t.mouseIsPressed ? '#' : '@');
    t.charColor(t.mouseIsPressed ? 255 : 120, 140, t.mouseIsPressed ? 90 : 255);
    t.point();
    t.pop();
    stage.say(`mouse ${mouse.x}, ${mouse.y}   moved ${t.movedX}, ${t.movedY}   pressed ${t.mouseIsPressed}`);
  });

  return stage.dispose;
};

export default mount;
