// Point#round, #ceil and #floor snapping a roaming point to a grid
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The white point roams; the others are its floor, round and ceil on a 40 unit grid.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group } = paper;
  const cell = 40;

  for (let x = 0; x <= 560; x += cell) new Path.Line({ from: [x, 0], to: [x, 400], strokeColor: '#252d3a', strokeWidth: 1.5 });
  for (let y = 0; y <= 400; y += cell) new Path.Line({ from: [0, y], to: [560, y], strokeColor: '#252d3a', strokeWidth: 1.5 });

  const live = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    const free = new paper.Point(280 + Math.sin(event.time * 0.8) * 190, 200 + Math.sin(event.time * 1.3) * 130);
    const grid = free.divide(cell);
    const marks: [paper.Point, string, number][] = [
      [grid.floor().multiply(cell), '#ff6fb5', 13],
      [grid.round().multiply(cell), '#7cf5c0', 17],
      [grid.ceil().multiply(cell), '#5ad1ff', 13],
    ];
    live.removeChildren();
    for (const [p, color, r] of marks) {
      live.addChild(new Path.Line({ from: free, to: p, strokeColor: color, strokeWidth: 2.5 }));
      live.addChild(new Path.Circle({ center: p, radius: r, strokeColor: color, strokeWidth: 4 }));
    }
    live.addChild(new Path.Circle({ center: free, radius: 8, fillColor: '#ffffff' }));
  };
  return stage.dispose;
};

export default mount;
