// Project#currentStyle: every item created afterwards starts with that style
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Set once on the project; none of the shapes below sets its own color or width.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  // Items made from here on inherit this style.
  scope.project.currentStyle = { strokeColor: '#ffc857', strokeWidth: 6, strokeCap: 'round', fillColor: new Color(1, 0.78, 0.34, 0.15) } as unknown as paper.Style;

  const shapes = [
    new Path.Circle({ center: [110, 200], radius: 70 }),
    new Path.Rectangle({ point: [220, 130], size: [140, 140], radius: 12 }),
    new Path.Star({ center: [460, 200], points: 5, radius1: 80, radius2: 36 }),
    new Path.Line({ from: [40, 340], to: [520, 340] }),
  ];
  scope.view.onFrame = (event: { time: number }) => {
    shapes.forEach((s, i) => {
      s.rotate(i === 3 ? 0 : 0.5 - i * 0.4);
      s.strokeColor!.hue = 40 + Math.sin(event.time + i) * 50 + i * 40;
    });
  };
  return stage.dispose;
};

export default mount;
