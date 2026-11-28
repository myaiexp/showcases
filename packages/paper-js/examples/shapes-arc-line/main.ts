// Path.Arc through three points and Path.Line between two, with the through point on the move
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The arc is the circle segment from `from` through `through` to `to`; the line joins the ends.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  const from = new Point(80, 300);
  const to = new Point(480, 300);
  const live = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    const through = new Point(280 + Math.sin(event.time * 0.8) * 120, 170 + Math.sin(event.time * 1.5) * 90);
    live.removeChildren();
    live.addChildren([
      new Path.Line({ from, to, strokeColor: '#566176', strokeWidth: 3, dashArray: [6, 8] }),
      new Path.Arc({ from, through, to, strokeColor: '#5ad1ff', strokeWidth: 6, strokeCap: 'round' }),
      new Path.Line({ from: through, to: new Point(through.x, 300), strokeColor: '#3b4658', strokeWidth: 2, dashArray: [4, 6] }),
      new Path.Circle({ center: from, radius: 9, fillColor: '#ffffff' }),
      new Path.Circle({ center: to, radius: 9, fillColor: '#ffffff' }),
      new Path.Circle({ center: through, radius: 10, fillColor: '#ffc857' }),
    ]);
  };
  return stage.dispose;
};

export default mount;
