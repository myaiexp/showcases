// Path.Circle from center and radius, Path.Ellipse from a center and size or a bounding rectangle
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Circle: center and radius. Ellipse: center and size, or the rectangle it fills.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Rectangle } = paper;

  const live = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    const k = Math.sin(event.time * 1.5);
    live.removeChildren();
    live.addChildren([
      new Path.Circle({ center: [110, 200], radius: 60 + k * 18, fillColor: '#5ad1ff' }),
      new Path.Ellipse({ center: [280, 200], size: [110 + k * 40, 150 - k * 40], fillColor: '#ff6fb5' }),
      // The same shape as a bounding rectangle: the ellipse is inscribed in it.
      new Path.Rectangle({ rectangle: new Rectangle([400, 120 - k * 10], [120, 160 + k * 20]), strokeColor: '#3b4658', strokeWidth: 2, dashArray: [5, 6] }),
      new Path.Ellipse({ rectangle: new Rectangle([400, 120 - k * 10], [120, 160 + k * 20]), fillColor: '#ffc857' }),
    ]);
  };
  return stage.dispose;
};

export default mount;
