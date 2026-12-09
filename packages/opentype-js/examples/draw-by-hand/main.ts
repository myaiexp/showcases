// A Path built by hand with moveTo, lineTo, quadTo, curveTo and close, then drawn
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Five calls build every outline: moveTo starts a contour, lineTo/quadTo/curveTo extend it, close ends it. Drag the sliders to move the control points.' });
  const g = stage.ctx;
  let bulge = 60;
  let round = 50;

  function draw() {
    stage.clear();
    const k = Math.min(stage.width / 360, stage.height / 240);
    const cx = stage.width / 2;
    const cy = stage.height / 2;
    const X = (x: number) => cx + x * k;
    const Y = (y: number) => cy + y * k;

    const path = new opentype.Path();
    path.moveTo(X(-120), Y(80)); // M: start in the bottom left
    path.lineTo(X(-120), Y(-20)); // L: straight up
    path.quadTo(X(-120), Y(-80 - round * 0.3), X(-120 + round), Y(-80)); // Q: a rounded corner, one control point
    path.lineTo(X(20), Y(-80)); // L: along the top
    path.curveTo(X(130 + bulge), Y(-80), X(130 + bulge), Y(80), X(20), Y(80)); // C: a bulge, two control points
    path.close(); // Z
    // A second contour, wound the other way, punches a hole.
    path.moveTo(X(-60), Y(-10));
    path.lineTo(X(-60), Y(30));
    path.lineTo(X(30), Y(30));
    path.lineTo(X(30), Y(-10));
    path.close();

    path.fill = INK;
    path.stroke = ACCENT;
    path.strokeWidth = 2;
    path.draw(g);

    // Show each control point and the handle that leads to it.
    g.fillStyle = GUIDE;
    g.strokeStyle = GUIDE;
    g.globalAlpha = 0.8;
    let prev = { x: 0, y: 0 };
    for (const c of path.commands) {
      if (c.type === 'Z') continue;
      const ctrls: [number, number][] = [];
      if (c.type === 'Q') ctrls.push([c.x1, c.y1]);
      if (c.type === 'C') ctrls.push([c.x1, c.y1], [c.x2, c.y2]);
      ctrls.forEach(([x, y], i) => {
        const from = c.type === 'C' && i === 1 ? { x: c.x, y: c.y } : prev;
        g.beginPath();
        g.moveTo(from.x, from.y);
        g.lineTo(x, y);
        g.stroke();
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fill();
      });
      prev = { x: c.x, y: c.y };
    }
    g.globalAlpha = 1;
    g.font = '12px ui-monospace, monospace';
    g.fillText(`${path.commands.length} commands: ${path.commands.map((c) => c.type).join(' ')}`, 10, stage.height - 10);
  }

  if (stage.preview) {
    stage.frame((t) => {
      bulge = 50 + 50 * Math.sin(t / 700);
      round = 50 + 30 * Math.sin(t / 900);
      draw();
    });
  } else {
    draw();
    stage.slider('Bulge', { min: 0, max: 160, step: 1, value: bulge, onInput: (v) => { bulge = v; draw(); } });
    stage.slider('Corner', { min: 0, max: 100, step: 1, value: round, onInput: (v) => { round = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
