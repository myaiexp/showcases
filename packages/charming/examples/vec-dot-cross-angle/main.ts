// vec.dot, vec.cross and vec.angle, drawn as a projection, a side and an arc
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move the pointer to aim b.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  const c = cm.vec(width / 2, height / 2 + 10);
  const len = Math.min(width, height) * 0.34;
  const fs = stage.preview ? 10 : 14;

  const arrow = (from: cm.Vec, to: cm.Vec, stroke: string): void => {
    const back = cm.vecSub(from, to).mag(10);
    for (const turn of [0.5, -0.5]) {
      const wing = back.clone();
      wing.set(back.x * Math.cos(turn) - back.y * Math.sin(turn), back.x * Math.sin(turn) + back.y * Math.cos(turn));
      root.append(cm.link, { x: to.x, y: to.y, x1: to.x + wing.x, y1: to.y + wing.y, stroke, strokeWidth: 3, strokeCap: 'round' });
    }
    root.append(cm.link, { x: from.x, y: from.y, x1: to.x, y1: to.y, stroke, strokeWidth: 3, strokeCap: 'round' });
  };

  stage.loop((t) => {
    const a = cm.vecFromAngle(-0.4 + Math.sin(t * 0.5) * 0.5).mult(len);
    const b = cm.vec(pointer.x - c.x, pointer.y - c.y);
    const dot = a.dot(b);
    const cross = a.cross(b);
    // The shadow of b on a: a's direction scaled by dot / |a|.
    const shadow = a.clone().norm().mult(dot / a.mag());
    const sweep = b.angle() - a.angle();
    const deg = (Math.atan2(Math.sin(sweep), Math.cos(sweep)) * 180) / Math.PI;

    root.append(cm.clear, { fill: INK });
    root.append(cm.link, { x: c.x, y: c.y, x1: c.x + shadow.x, y1: c.y + shadow.y, stroke: '#fcd34d', strokeWidth: 8, strokeOpacity: 0.45 });
    root.append(cm.link, { x: c.x + b.x, y: c.y + b.y, x1: c.x + shadow.x, y1: c.y + shadow.y, stroke: '#586274' });
    arrow(c, cm.vecAdd(c, a), '#5eead4');
    arrow(c, cm.vecAdd(c, b), '#f9a8d4');
    const arc = Array.from({ length: 24 }, (_, i) => {
      const k = a.angle() + (Math.atan2(Math.sin(sweep), Math.cos(sweep)) * i) / 23;
      return cm.vecFromAngle(k).mult(32);
    });
    root.data(arc).append(cm.line, { x: (d) => c.x + d.x, y: (d) => c.y + d.y, stroke: '#c4b5fd', strokeWidth: 2 });
    const lines = [`a.dot(b)    ${dot.toFixed(0)}`, `a.cross(b)  ${cross.toFixed(0)}  (${cross > 0 ? 'b clockwise of a' : 'b counter-clockwise'})`, `angle b - a ${deg.toFixed(0)} deg`];
    root.data(lines).append(cm.text, { text: (d) => d, x: 10, y: (_, i) => 18 + i * (fs + 6), fill: '#c9d1d9', fontSize: fs, fontFamily: 'monospace' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
