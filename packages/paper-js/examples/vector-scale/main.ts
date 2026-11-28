// Vector length: multiply and divide scale it, normalize(n) sets it without turning
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'One vector at a fixed angle: times a factor, divided by it, and normalized to a set length.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  let factor = 1.5;
  const live = new Group();
  const arrow = (from: paper.Point, vec: paper.Point, color: string): void => {
    const to = from.add(vec);
    const head = vec.normalize(Math.min(14, vec.length));
    live.addChildren([
      new Path.Line({ from, to: to.subtract(head), strokeColor: color, strokeWidth: 5, strokeCap: 'round' }),
      new Path({ segments: [to.subtract(head.rotate(30, [0, 0]).multiply(1.3)), to, to.subtract(head.rotate(-30, [0, 0]).multiply(1.3))], strokeColor: color, strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' }),
    ]);
  };

  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) factor = 1.5 + Math.sin(event.time * 1.2);
    const base = new Point({ angle: -20, length: 90 });
    live.removeChildren();
    const rows: [string, paper.Point, string][] = [
      ['vector', base, '#ffffff'],
      ['multiply', base.multiply(factor), '#5ad1ff'],
      ['divide', base.divide(factor), '#ff6fb5'],
      ['normalize(30)', base.normalize(30), '#ffc857'],
      ['length = 160', new Point({ angle: base.angle, length: 160 }), '#7cf5c0'],
    ];
    rows.forEach(([, vec, color], i) => arrow(new Point(60, 60 + i * 70).add([0, vec.y < 0 ? -vec.y * 0.3 : 0]).add([0, 18]), vec, color));
  };
  slider(stage, 'factor', 0.2, 3, 0.05, factor, (v) => (factor = v), (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
