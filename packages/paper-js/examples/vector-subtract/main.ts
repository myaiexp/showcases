// A vector from two points: point2 - point1, with its legs, length and angle
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Move the pointer over the canvas to steer point 2; the vector is point2.subtract(point1).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group, Tool } = paper;

  const point1 = new Point(150, 120);
  let point2 = new Point(400, 300);
  let steered = false;
  const text = readout(stage);
  const live = new Group();

  const tool = new Tool();
  tool.onMouseMove = (event: paper.ToolEvent) => {
    steered = true;
    point2 = event.point;
  };

  scope.view.onFrame = (event: { time: number }) => {
    if (!steered) point2 = new Point(300 + Math.cos(event.time * 0.8) * 170, 220 + Math.sin(event.time * 1.1) * 120);
    // The tutorial: vector = point2 - point1.
    const vector = point2.subtract(point1);
    const corner = new Point(point2.x, point1.y);
    const head = vector.normalize(16);
    live.removeChildren();
    live.addChildren([
      new Path.Line({ from: point1, to: corner, strokeColor: '#ff6fb5', strokeWidth: 3, dashArray: [8, 6] }),
      new Path.Line({ from: corner, to: point2, strokeColor: '#ffc857', strokeWidth: 3, dashArray: [8, 6] }),
      new Path.Line({ from: point1, to: point2.subtract(head), strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round' }),
      new Path({ segments: [point2.subtract(head.rotate(30, [0, 0]).multiply(1.3)), point2, point2.subtract(head.rotate(-30, [0, 0]).multiply(1.3))], strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' }),
      new Path.Circle({ center: point1, radius: 9, fillColor: '#ffffff' }),
      new Path.Circle({ center: point2, radius: 9, fillColor: '#8a95a5' }),
    ]);
    if (text) text.textContent = `vector ${vector.x.toFixed(0)}, ${vector.y.toFixed(0)}   length ${vector.length.toFixed(1)}   angle ${vector.angle.toFixed(1)}`;
  };

  return stage.dispose;
};

export default mount;
