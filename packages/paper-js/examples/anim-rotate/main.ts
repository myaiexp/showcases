// View#onFrame: rotating a square every frame, in place and around a point
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each frame rotates the squares by a fixed number of degrees; the pink one turns around the white point instead of itself.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point } = paper;

  let degrees = 3;
  const own = new Path.Rectangle({ point: [100, 130], size: [140, 140], radius: 8, strokeColor: '#5ad1ff', strokeWidth: 5 });
  const orbiter = new Path.Rectangle({ point: [380, 150], size: [70, 70], radius: 6, strokeColor: '#ff6fb5', strokeWidth: 5 });
  const pivot = new Point(415, 270);
  new Path.Circle({ center: pivot, radius: 7, fillColor: '#ffffff' });

  scope.view.onFrame = () => {
    own.rotate(degrees);
    orbiter.rotate(degrees, pivot);
  };
  slider(stage, 'degrees per frame', -8, 8, 0.5, degrees, (v) => (degrees = v));
  return stage.dispose;
};

export default mount;
