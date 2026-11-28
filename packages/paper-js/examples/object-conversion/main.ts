// Object conversion: arrays, plain objects and Sizes are accepted wherever a Point is
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Three dots, three notations for the same kind of value: [x, y], { x, y } and { width, height }.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const mk = (color: string): paper.Path => new Path.Circle({ center: [0, 0], radius: 22, fillColor: color });
  const viaArray = mk('#5ad1ff');
  const viaObject = mk('#ff6fb5');
  const viaSize = mk('#ffc857');
  [90, 200, 310].forEach((y) => new Path.Rectangle({ point: [40, y - 40], size: [480, 80], radius: 14, strokeColor: '#2a3342', strokeWidth: 2 }));

  scope.view.onFrame = (event: { time: number }) => {
    const s = (Math.sin(event.time * 1.4) * 0.5 + 0.5) * 400;
    viaArray.position = [80 + s, 90];
    viaObject.position = { x: 80 + (400 - s), y: 200 } as unknown as paper.Point;
    // A Size where a Point is expected is converted on the fly: width becomes x, height y.
    viaSize.position = { width: 80 + Math.abs(Math.sin(event.time * 0.9)) * 400, height: 310 } as unknown as paper.Point;
  };
  return stage.dispose;
};

export default mount;
