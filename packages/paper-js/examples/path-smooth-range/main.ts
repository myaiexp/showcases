// Path#smooth with from and to: only the handles inside the range are touched
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A zigzag whose segments are smoothed only from one index to another; the window slides along.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Segment, Group, Point } = paper;

  const points = Array.from({ length: 10 }, (_, i) => new Point(40 + i * 53, 200 + (i % 2 ? -90 : 90)));
  new Path({ segments: points.map((p) => new Segment(p)), strokeColor: '#313a4a', strokeWidth: 2, dashArray: [4, 6] });
  const path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' });
  const marks = new Group();
  let from = 2;
  let auto = true;
  const width = 4;

  const apply = (): void => {
    path.segments = points.map((p) => new Segment(p));
    path.smooth({ type: 'continuous', from, to: from + width });
    marks.removeChildren();
    points.forEach((p, i) => {
      const inside = i >= from && i <= from + width;
      marks.addChild(new Path.Circle({ center: p, radius: inside ? 9 : 5, fillColor: inside ? '#ffc857' : '#ffffff' }));
    });
  };
  apply();

  scope.view.onFrame = (event: { time: number }) => {
    if (!auto) return;
    const next = Math.round(((Math.sin(event.time * 0.7) + 1) / 2) * (points.length - 1 - width));
    if (next !== from) {
      from = next;
      apply();
    }
  };
  slider(stage, 'from', 0, points.length - 1 - width, 1, from, (v) => {
    auto = false;
    from = v;
    apply();
  });
  return stage.dispose;
};

export default mount;
