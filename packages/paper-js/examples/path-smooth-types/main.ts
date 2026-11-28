// Path#smooth types: asymmetric, continuous, catmull-rom and geometric on the same points
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Same wobbling points in each cell; only the smoothing type changes.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  const kinds = [
    { type: 'asymmetric', color: '#5ad1ff' },
    { type: 'continuous', color: '#ff6fb5' },
    { type: 'catmull-rom', color: '#ffc857' },
    { type: 'geometric', color: '#7cf5c0' },
  ];
  const cells = kinds.map((kind, i) => {
    const origin = new Point(20 + (i % 2) * 280, 20 + Math.floor(i / 2) * 190);
    return {
      kind,
      origin,
      guide: new Path({ strokeColor: '#313a4a', strokeWidth: 2, dashArray: [4, 6] }),
      path: new Path({ strokeColor: kind.color, strokeWidth: 5, strokeCap: 'round' }),
    };
  });
  const dots = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    dots.removeChildren();
    for (const { kind, origin, guide, path } of cells) {
      const pts = [0, 1, 2, 3, 4].map((i) => origin.add([i * 52 + 10, 90 + (i % 2 ? -55 : 55) * Math.sin(event.time * 0.9 + i * 0.5)]));
      guide.segments = pts.map((p) => new paper.Segment(p));
      path.segments = pts.map((p) => new paper.Segment(p));
      path.smooth({ type: kind.type });
      for (const p of pts) dots.addChild(new Path.Circle({ center: p, radius: 5, fillColor: '#ffffff' }));
    }
  };
  return stage.dispose;
};

export default mount;
