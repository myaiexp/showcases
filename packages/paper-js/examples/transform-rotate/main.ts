// Item#rotate: around the item's own center, and around a point somewhere else
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left square: rotate(3). Right square: rotate(3, point), swinging around the white pin.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point } = paper;

  const spinner = new Path.Rectangle({ point: [60, 140], size: [120, 120], radius: 10, fillColor: '#5ad1ff' });
  const swinger = new Path.Rectangle({ point: [340, 160], size: [70, 70], radius: 8, fillColor: '#ff6fb5' });
  const pin = new Point(370, 260);
  new Path.Line({ from: pin, to: swinger.position, strokeColor: '#3b4658', strokeWidth: 2, dashArray: [5, 6] });
  const arm = new Path.Line({ from: pin, to: swinger.position, strokeColor: '#566176', strokeWidth: 2 });
  new Path.Circle({ center: pin, radius: 8, fillColor: '#ffffff' });
  new Path.Circle({ center: spinner.position, radius: 6, fillColor: '#ffffff' });

  scope.view.onFrame = () => {
    spinner.rotate(3);
    swinger.rotate(3, pin);
    arm.segments[1]!.point = swinger.position;
  };
  return stage.dispose;
};

export default mount;
