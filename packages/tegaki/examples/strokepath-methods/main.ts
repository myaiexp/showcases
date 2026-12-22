// new StrokePath(points): length, pointAt, slice, bounds and map, drawn on a plain canvas
import { StrokePath } from 'tegaki/core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** Draws a path as a ribbon: each segment as wide as its first point. */
function ribbon(g: CanvasRenderingContext2D, path: StrokePath, color: string): void {
  g.strokeStyle = color;
  g.lineCap = 'round';
  path.points.forEach((p, i) => {
    const next = path.points[i + 1];
    if (!next) return;
    g.lineWidth = p.width;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(next.x, next.y);
    g.stroke();
  });
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Dim: the path. Cream: slice(0, t). Orange: pointAt(t) with its direction. Dashed: bounds() of the slice. Magenta: map() squashing the path.' });
  const box = stage.pane();
  box.style.padding = '0';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  box.style.height = '100%';
  box.append(canvas);
  const g = canvas.getContext('2d')!;

  // Points are { x, y, width, t }: t is the draw progress at which the pen reaches the point.
  const [W, H] = [stage.width, stage.height];
  const points = Array.from({ length: 80 }, (_, i) => {
    const t = i / 79;
    return { x: W * 0.1 + t * W * 0.8, y: H * 0.38 + Math.sin(t * Math.PI * 2) * H * 0.2, width: 3 + 12 * Math.sin(Math.PI * t), t };
  });
  const path = new StrokePath(points);
  const state = { t: 0.5, auto: true };

  stage.slider('t', { min: 0, max: 1, step: 0.01, value: state.t, onInput: (v) => {
    state.t = v;
    state.auto = false;
  } });

  stage.frame((now) => {
    if (state.auto) state.t = 0.5 - 0.5 * Math.cos(now / 1200);
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * dpr)) [canvas.width, canvas.height] = [Math.round(W * dpr), Math.round(H * dpr)];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    ribbon(g, path, '#3a4256');
    const drawn = path.slice(0, state.t); // the part the pen has drawn, re-timed to its own 0..1
    if (drawn.points.length > 1) ribbon(g, drawn, '#f2ead7');
    const squashed = path.map((p) => ({ ...p, y: H * 0.78 + (p.y - H * 0.38) * 0.35, width: p.width * 0.6 }));
    ribbon(g, squashed, '#ff4d8d');

    const pen = path.pointAt(state.t); // { x, y, angle, width }
    g.fillStyle = g.strokeStyle = '#ffb020';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(pen.x, pen.y, Math.max(4, pen.width / 2 + 2), 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(pen.x, pen.y);
    g.lineTo(pen.x + Math.cos(pen.angle) * 30, pen.y + Math.sin(pen.angle) * 30);
    g.stroke();

    const box2 = drawn.bounds(); // null for an empty path
    if (box2) {
      g.setLineDash([5, 4]);
      g.lineWidth = 1;
      g.strokeRect(box2.minX, box2.minY, box2.maxX - box2.minX, box2.maxY - box2.minY);
      g.setLineDash([]);
    }
    stage.info(
      `length ${path.length.toFixed(1)} px\n` +
        `pointAt(${state.t.toFixed(2)}) → x ${pen.x.toFixed(1)}, y ${pen.y.toFixed(1)}, angle ${pen.angle.toFixed(2)}, width ${pen.width.toFixed(1)}\n` +
        `slice(0, ${state.t.toFixed(2)}).bounds() → ${box2 ? `${box2.minX.toFixed(0)},${box2.minY.toFixed(0)} to ${box2.maxX.toFixed(0)},${box2.maxY.toFixed(0)}` : 'null'}`,
    );
  });

  stage.say('StrokePath: pointAt(t), slice(0, t), bounds(), map(fn)');
  return stage.dispose;
};

export default mount;
