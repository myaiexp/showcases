// View: projectToView and viewToProject convert between project units and canvas pixels
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The view is rotated and zoomed. The HTML dot is placed with view.projectToView(point) and sits on the paper dot; the mouse is turned back with view.viewToProject.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const view = scope.view;
  view.rotation = 20;
  view.scale(1.2);
  const track = new Path.Ellipse({ center: [280, 200], size: [380, 220], strokeColor: new Color(1, 1, 1, 0.3), dashArray: [4, 6] });
  const paperDot = new Path.Circle({ center: [0, 0], radius: 12, fillColor: new Color('#ff8fb1') });
  const domDot = document.createElement('div');
  domDot.style.cssText = 'position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#12151b;border:2px solid #7cf0c5;pointer-events:none';
  stage.frame.append(domDot);
  const info = readout(stage);
  const mouse = new Point(0, 0);
  stage.canvas.addEventListener('mousemove', (e) => {
    const r = stage.canvas.getBoundingClientRect();
    mouse.set(e.clientX - r.left, e.clientY - r.top);
  });
  view.onFrame = (event: { time: number }) => {
    const p = track.getPointAt(((event.time * 0.12) % 1) * track.length);
    paperDot.position = p;
    const px = view.projectToView(p);
    domDot.style.left = `${px.x}px`;
    domDot.style.top = `${px.y}px`;
    if (info) info.textContent = `project ${p.x.toFixed(0)}, ${p.y.toFixed(0)}  →  view ${px.x.toFixed(0)}, ${px.y.toFixed(0)}px   mouse (view ${mouse.x.toFixed(0)}, ${mouse.y.toFixed(0)}) → project ${view.viewToProject(mouse).x.toFixed(0)}, ${view.viewToProject(mouse).y.toFixed(0)}`;
  };
  return stage.dispose;
};

export default mount;
