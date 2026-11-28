// CurveLocation: tangent, normal and curvature read at a moving location along a path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'path.getLocationAt(offset) gives .point, .tangent, .normal and .curvature. The circle has radius 1 / curvature and sits on the normal.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const path = new Path({ strokeColor: new Color('#9bd0ff'), strokeWidth: 3 });
  path.add([30, 300], [150, 80], [280, 320], [410, 80], [530, 280]);
  path.smooth();
  const tangent = new Path.Line({ from: [0, 0], to: [1, 1], strokeColor: new Color('#ffd166'), strokeWidth: 3 });
  const normal = new Path.Line({ from: [0, 0], to: [1, 1], strokeColor: new Color('#ff6b8b'), strokeWidth: 3 });
  const circle = new Path.Circle({ center: [0, 0], radius: 30, strokeColor: new Color(1, 1, 1, 0.5), strokeWidth: 1.5 });
  const dot = new Path.Circle({ center: [0, 0], radius: 6, fillColor: new Color('white') });
  scope.view.onFrame = (event: { time: number }) => {
    const loc = path.getLocationAt((Math.sin(event.time * 0.6) * 0.5 + 0.5) * path.length);
    if (!loc) return;
    const p = loc.point;
    tangent.segments[0]!.point = p.subtract(loc.tangent.multiply(50));
    tangent.segments[1]!.point = p.add(loc.tangent.multiply(50));
    normal.segments[0]!.point = p;
    normal.segments[1]!.point = p.add(loc.normal.multiply(50));
    dot.position = p;
    const radius = Math.min(1 / Math.max(Math.abs(loc.curvature), 1e-3), 160);
    const centre = p.add(loc.normal.multiply(radius * Math.sign(loc.curvature || 1)));
    circle.scale(radius / (circle.bounds.width / 2));
    circle.position = centre;
  };
  return stage.dispose;
};

export default mount;
