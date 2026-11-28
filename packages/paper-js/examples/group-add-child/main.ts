// Group#addChild moves an item between parents; iterating children changes them all
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Two groups spin in opposite directions. Each step hands one circle to the other group with addChild.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point, Color } = paper;

  const pivotA = new Point(150, 200);
  const pivotB = new Point(410, 200);
  const a = new Group();
  const b = new Group();
  for (let i = 0; i < 6; i++) {
    const circle = new Path.Circle({ center: [0, 0], radius: 17, fillColor: new Color({ hue: 190 + i * 30, saturation: 0.7, brightness: 1 }) });
    (i < 3 ? a : b).addChild(circle);
  }
  const place = (g: paper.Group, pivot: paper.Point): void => {
    g.children.forEach((c, i) => {
      const angle = (i / g.children.length) * 360;
      c.position = pivot.add(new Point({ angle, length: 80 }));
    });
  };
  place(a, pivotA);
  place(b, pivotB);
  new Path.Circle({ center: pivotA, radius: 90, strokeColor: '#2f3a4a', strokeWidth: 2 });
  new Path.Circle({ center: pivotB, radius: 90, strokeColor: '#2f3a4a', strokeWidth: 2 });

  let flip = 0;
  const move = (): void => {
    const [from, to, pivot] = flip++ % 2 ? [b, a, pivotA] as const : [a, b, pivotB] as const;
    const child = from.lastChild;
    if (!child || from.children.length < 2) return;
    to.addChild(child);
    place(to, pivot);
    place(from, to === a ? pivotB : pivotA);
  };
  button(stage, 'Move one', move);
  stage.every(1300, move);

  scope.view.onFrame = () => {
    a.rotate(1.5, pivotA);
    b.rotate(-1.5, pivotB);
  };
  return stage.dispose;
};

export default mount;
