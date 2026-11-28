// Curve: getNearestLocation finds the closest point on a path, with its curve and distance
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A point orbits (or follows the mouse). path.getNearestLocation(point) returns a CurveLocation: point, distance, curve index and time.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const path = new Path({ strokeColor: new Color('#9bd0ff'), strokeWidth: 4, closed: true });
  for (let i = 0; i < 6; i++) path.add(new Point(280 + Math.cos((i / 6) * 6.283) * (i % 2 ? 90 : 170), 200 + Math.sin((i / 6) * 6.283) * (i % 2 ? 70 : 130)));
  path.smooth();
  const probe = new Path.Circle({ center: [0, 0], radius: 8, fillColor: new Color('#ffd166') });
  const nearest = new Path.Circle({ center: [0, 0], radius: 6, fillColor: new Color('#ff6b8b') });
  const link = new Path.Line({ from: [0, 0], to: [1, 1], strokeColor: new Color('white'), strokeWidth: 1.5, dashArray: [4, 4] });
  const info = readout(stage);
  let mouse: paper.Point | null = null;
  scope.view.onMouseMove = (e: { point: paper.Point }) => (mouse = e.point);
  scope.view.onMouseLeave = () => (mouse = null);
  scope.view.onFrame = (event: { time: number }) => {
    const p = mouse ?? new Point(280 + Math.cos(event.time * 0.9) * 140, 200 + Math.sin(event.time * 1.3) * 100);
    const loc = path.getNearestLocation(p);
    probe.position = p;
    nearest.position = loc.point;
    link.segments[0]!.point = p;
    link.segments[1]!.point = loc.point;
    nearest.fillColor = new Color({ hue: loc.index * 60, saturation: 0.7, brightness: 1 });
    if (info) info.textContent = `distance ${loc.distance.toFixed(1)}   curve ${loc.index}   time ${loc.time.toFixed(2)}   offset ${loc.offset.toFixed(0)}`;
  };
  return stage.dispose;
};

export default mount;
