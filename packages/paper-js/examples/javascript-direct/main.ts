// Plain JavaScript: paper.Path, add() instead of +, and view.onFrame set by hand
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'No PaperScript: every class comes from paper, and points use add().' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point } = paper;

  // PaperScript: path.lineTo(start + [200, -50]). In JavaScript the operator is a method.
  const start = new Point(70, 300);
  const path = new Path({ strokeColor: '#ffc857', strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' });
  path.moveTo(start);
  const legs = [new Point(110, -140), new Point(100, 120), new Point(110, -120), new Point(100, 100)];
  let tip = start;
  for (const leg of legs) {
    tip = tip.add(leg);
    path.lineTo(tip);
  }

  // The frame handler is installed on the view, not declared as a global function.
  const dot = new Path.Circle({ center: start, radius: 9, fillColor: '#ffffff' });
  scope.view.onFrame = (event: { time: number }) => {
    const t = (event.time * 0.25) % 1;
    dot.position = path.getPointAt(path.length * t) ?? start;
    path.dashOffset = -event.time * 20;
    path.dashArray = [14, 10];
  };

  return stage.dispose;
};

export default mount;
