// View: zoom and center pan and magnify the whole project, with rotation as a third knob
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'view.zoom scales, view.center decides which project point sits in the middle, view.rotation turns the camera. Nothing in the project moves.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  for (let x = 0; x <= 560; x += 40) new Path.Line({ from: [x, 0], to: [x, 400], strokeColor: new Color(1, 1, 1, 0.12) });
  for (let y = 0; y <= 400; y += 40) new Path.Line({ from: [0, y], to: [560, y], strokeColor: new Color(1, 1, 1, 0.12) });
  new Path.Circle({ center: [140, 120], radius: 50, fillColor: new Color('#ff8a6b') });
  new Path.Star({ center: [400, 130], points: 6, radius1: 34, radius2: 66, fillColor: new Color('#ffd166') });
  new Path.Rectangle({ point: [230, 250], size: [210, 90], radius: 14, fillColor: new Color('#7cc4ff') });
  const view = scope.view;
  const fit = view.zoom;
  let k = 1;
  let cx = 280;
  let cy = 200;
  const set = (): void => {
    view.zoom = fit * k;
    view.center = new Point(cx, cy);
  };
  view.onFrame = (event: { time: number }) => {
    if (!stage.preview) return;
    k = 1.8 + Math.sin(event.time * 0.7) * 1.1;
    cx = 280 + Math.cos(event.time * 0.5) * 140;
    cy = 200 + Math.sin(event.time * 0.4) * 90;
    view.rotation = Math.sin(event.time * 0.3) * 12;
    set();
  };
  slider(stage, 'zoom', 0.5, 4, 0.05, 1, (v) => ((k = v), set()), (v) => `×${v.toFixed(2)}`);
  slider(stage, 'center x', 0, 560, 5, cx, (v) => ((cx = v), set()));
  slider(stage, 'center y', 0, 400, 5, cy, (v) => ((cy = v), set()));
  slider(stage, 'rotation', -180, 180, 1, 0, (v) => (view.rotation = v), (v) => `${v}°`);
  return stage.dispose;
};

export default mount;
