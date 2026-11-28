// Curve: getIntersections returns every crossing of two paths as CurveLocations
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each dot is a CurveLocation from wave.getIntersections(loop); its .point is where the curves meet.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group, Point } = paper;

  const wave = new Path({ strokeColor: new Color('#7cc4ff'), strokeWidth: 3 });
  wave.add([30, 200], [150, 60], [280, 340], [410, 60], [530, 200]);
  wave.smooth();
  const loop = new Path.Ellipse({ center: [280, 200], size: [300, 220], strokeColor: new Color('#ffb86b'), strokeWidth: 3 });
  const dots = new Group();
  const info = readout(stage);
  scope.view.onFrame = (event: { time: number; count: number }) => {
    loop.rotate(0.5);
    loop.position = new Point(280 + Math.sin(event.time * 0.7) * 60, 200);
    if (event.count % 2) return;
    dots.removeChildren();
    const hits = wave.getIntersections(loop);
    hits.forEach((h, i) => dots.addChild(new Path.Circle({ center: h.point, radius: 7, fillColor: new Color({ hue: 320 + i * 25, saturation: 0.6, brightness: 1 }) })));
    if (info) info.textContent = `${hits.length} intersections`;
  };
  return stage.dispose;
};

export default mount;
