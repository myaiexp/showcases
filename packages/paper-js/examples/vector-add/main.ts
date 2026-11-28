// Vector addition: vector1 + vector2 as one combined move, and vector1 - vector2
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Blue then pink gives the white sum. Switch to subtract to go backwards along the pink vector.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  let subtract = false;
  const live = new Group();
  const arrow = (from: paper.Point, vec: paper.Point, color: string, width = 5): void => {
    const to = from.add(vec);
    const head = vec.normalize(16);
    live.addChildren([
      new Path.Line({ from, to: to.subtract(head), strokeColor: color, strokeWidth: width, strokeCap: 'round' }),
      new Path({ segments: [to.subtract(head.rotate(30, [0, 0]).multiply(1.3)), to, to.subtract(head.rotate(-30, [0, 0]).multiply(1.3))], strokeColor: color, strokeWidth: width, strokeCap: 'round', strokeJoin: 'round' }),
    ]);
  };

  scope.view.onFrame = (event: { time: number }) => {
    const start = new Point(130, 290);
    const vector1 = new Point({ angle: -50, length: 150 });
    const vector2 = new Point({ angle: 20 + Math.sin(event.time * 0.9) * 70, length: 120 + Math.sin(event.time * 1.3) * 40 });
    const result = subtract ? vector1.subtract(vector2) : vector1.add(vector2);
    live.removeChildren();
    arrow(start, vector1, '#5ad1ff');
    // For subtraction the pink vector is walked in reverse.
    arrow(start.add(vector1), subtract ? vector2.multiply(-1) : vector2, '#ff6fb5');
    arrow(start, result, '#ffffff', 4);
    live.addChild(new Path.Circle({ center: start, radius: 8, fillColor: '#8a95a5' }));
  };
  checkbox(stage, 'subtract instead', false, (v) => (subtract = v));
  return stage.dispose;
};

export default mount;
