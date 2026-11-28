// Item#position and Item#bounds: the center and the bounding rectangle of a turning item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The dashed box is item.bounds, recomputed as the star turns; the dot is item.position, the center of the bounds.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group } = paper;

  const star = new Path.Star({ center: [280, 200], points: 3, radius1: 120, radius2: 40, fillColor: '#5ad1ff' });
  const live = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    star.rotate(1.5);
    star.position = new paper.Point(280 + Math.sin(event.time) * 80, 200 + Math.cos(event.time * 0.8) * 30);
    live.removeChildren();
    live.addChildren([
      new Path.Rectangle({ rectangle: star.bounds, strokeColor: '#ffc857', strokeWidth: 3, dashArray: [8, 6] }),
      new Path.Circle({ center: star.position, radius: 7, fillColor: '#ffffff' }),
      new Path.Circle({ center: star.bounds.topLeft, radius: 6, fillColor: '#ff6fb5' }),
      new Path.Circle({ center: star.bounds.bottomRight, radius: 6, fillColor: '#ff6fb5' }),
    ]);
  };
  return stage.dispose;
};

export default mount;
