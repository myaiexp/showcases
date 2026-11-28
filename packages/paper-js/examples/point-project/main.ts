// Point#project, #dot and #cross: dropping a moving point onto a line
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The foot of the dashed line is vector.project(axis); dot and cross measure alignment and the turn.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  const origin = new Point(90, 300);
  const axis = new Point({ angle: -24, length: 400 });
  new Path.Line({ from: origin.subtract(axis.normalize(60)), to: origin.add(axis), strokeColor: '#5ad1ff', strokeWidth: 4, strokeCap: 'round' });
  const text = readout(stage);
  const live = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    const p = new Point(290 + Math.cos(event.time * 0.9) * 150, 170 + Math.sin(event.time * 1.4) * 90);
    const vector = p.subtract(origin);
    const foot = origin.add(vector.project(axis));
    live.removeChildren();
    live.addChildren([
      new Path.Line({ from: origin, to: p, strokeColor: '#3b4658', strokeWidth: 3 }),
      new Path.Line({ from: p, to: foot, strokeColor: '#ffc857', strokeWidth: 3, dashArray: [7, 6] }),
      new Path.Circle({ center: foot, radius: 8, fillColor: '#ffc857' }),
      new Path.Circle({ center: p, radius: 11, fillColor: '#ffffff' }),
      new Path.Circle({ center: origin, radius: 7, fillColor: '#8a95a5' }),
    ]);
    if (text) text.textContent = `dot ${vector.dot(axis).toFixed(0)}   cross ${vector.cross(axis).toFixed(0)}   projected length ${vector.project(axis).length.toFixed(1)}`;
  };
  return stage.dispose;
};

export default mount;
