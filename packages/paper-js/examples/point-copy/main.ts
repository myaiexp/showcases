// Point copies versus references: new Point(p) and clone() stay put, a plain variable follows
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Moving the white point moves its reference too; the copy and the clone keep the old position.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group } = paper;

  const original = new Point(100, 200);
  // Same object under another name: changes show on both.
  const reference = original;
  // Real copies: independent from here on.
  const copy = new Point(original);
  const clone = original.clone();

  const live = new Group();
  const dot = (p: paper.Point, r: number, color: string, filled: boolean): paper.Path =>
    new Path.Circle({ center: p, radius: r, fillColor: filled ? color : null, strokeColor: color, strokeWidth: 4 });

  scope.view.onFrame = (event: { time: number }) => {
    // Edit x and y of the original, as the tutorial does with myPoint.x = ...
    original.x = 100 + (Math.sin(event.time * 1.1) * 0.5 + 0.5) * 360;
    original.y = 200 + Math.sin(event.time * 2.2) * 90;
    live.removeChildren();
    live.addChildren([
      new Path.Line({ from: copy, to: original, strokeColor: '#3b4658', strokeWidth: 2, dashArray: [6, 8] }),
      dot(copy, 22, '#ff6fb5', false),
      dot(clone, 12, '#ffc857', true),
      dot(reference, 30, '#7cf5c0', false),
      dot(original, 14, '#ffffff', true),
    ]);
  };
  return stage.dispose;
};

export default mount;
