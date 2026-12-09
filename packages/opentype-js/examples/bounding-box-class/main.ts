// new BoundingBox() then addBezier / addQuad / addPoint: the box around curves, not control points
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

type Mode = 'cubic' | 'quad' | 'points';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag a dot (or let them drift). The amber box is exactly the curve; the dashed hull of the control points is bigger.' });
  let mode: Mode = 'cubic';
  let auto = true;
  let pts: [number, number][] = [];
  let drag = -1;

  const home = (): [number, number][] => {
    const w = stage.width;
    const h = stage.height;
    return [[w * 0.15, h * 0.7], [w * 0.3, h * 0.1], [w * 0.7, h * 0.95], [w * 0.85, h * 0.3]];
  };
  pts = home();

  stage.frame((t) => {
    const c = stage.ctx;
    if (auto) {
      const base = home();
      pts = base.map(([x, y], i) => [x + Math.sin(t / 900 + i * 1.7) * stage.width * 0.07, y + Math.cos(t / 1100 + i * 2.3) * stage.height * 0.12]);
    }
    stage.clear();
    const used = mode === 'cubic' ? pts : mode === 'quad' ? pts.slice(0, 3) : pts;
    const box = new opentype.BoundingBox();
    const path = new opentype.Path();
    const [p0, p1, p2, p3] = pts as [[number, number], [number, number], [number, number], [number, number]];
    if (mode === 'cubic') {
      box.addBezier(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      path.moveTo(...p0);
      path.curveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
    } else if (mode === 'quad') {
      box.addQuad(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]);
      path.moveTo(...p0);
      path.quadTo(p1[0], p1[1], p2[0], p2[1]);
    } else {
      for (const [x, y] of pts) box.addPoint(x, y);
    }
    path.fill = null;
    path.stroke = INK;
    path.strokeWidth = 3;
    path.draw(c);
    c.strokeStyle = GUIDE;
    c.lineWidth = 1;
    c.setLineDash([4, 4]);
    c.beginPath();
    used.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = ACCENT;
    c.lineWidth = 2;
    c.strokeRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1);
    used.forEach(([x, y]) => {
      c.fillStyle = GUIDE;
      c.beginPath();
      c.arc(x, y, 5, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = 'center';
    const call = mode === 'cubic' ? 'addBezier' : mode === 'quad' ? 'addQuad' : 'addPoint x4';
    c.fillText(`box.${call}(...)  ->  ${Math.round(box.x2 - box.x1)} x ${Math.round(box.y2 - box.y1)}`, stage.width / 2, stage.height - 10);
  });

  if (stage.preview) stage.every(2600, (i) => (mode = (['cubic', 'quad', 'points'] as const)[(i + 1) % 3]!));
  const pos = (e: PointerEvent): [number, number] => {
    const r = stage.canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  stage.canvas.addEventListener(
    'pointerdown',
    (e) => {
      const [x, y] = pos(e);
      drag = pts.findIndex(([px, py]) => Math.hypot(px - x, py - y) < 16);
      if (drag >= 0) {
        auto = false;
        stage.canvas.setPointerCapture(e.pointerId);
      }
    },
    { signal: stage.signal },
  );
  stage.canvas.addEventListener('pointermove', (e) => drag >= 0 && (pts[drag] = pos(e)), { signal: stage.signal });
  stage.canvas.addEventListener('pointerup', () => (drag = -1), { signal: stage.signal });
  stage.select<Mode>('Method', {
    options: [
      { value: 'cubic', label: 'addBezier' },
      { value: 'quad', label: 'addQuad' },
      { value: 'points', label: 'addPoint' },
    ],
    value: mode,
    onChange: (v) => (mode = v),
  });
  stage.toggle('Drift', { checked: auto, onChange: (v) => ((auto = v), v && (pts = home())) });
  return stage.dispose;
};

export default mount;
