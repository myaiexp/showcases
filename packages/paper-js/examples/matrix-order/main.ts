// Matrix: appended and prepended compose the same two steps in different orders
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Same translation, same rotation. translate.appended(rotate) and translate.prepended(rotate) put the arrows in different places; the dim arrow is untransformed.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Matrix, Color } = paper;

  const arrow = (color: string): paper.Path =>
    new Path({ segments: [[0, -10], [60, -10], [60, -26], [96, 0], [60, 26], [60, 10], [0, 10]], closed: true, fillColor: new Color(color), applyMatrix: false });
  const origin = new Path.Circle({ center: [280, 200], radius: 5, fillColor: new Color('white') });
  const ghost = arrow('#ffffff30');
  ghost.position = origin.position;
  const a = arrow('#ffb86b');
  const b = arrow('#7cf0c5');
  scope.view.onFrame = (event: { time: number }) => {
    const move = new Matrix().translate(0, -100);
    const turn = new Matrix().rotate((event.time * 30) % 360, 0, 0);
    a.matrix = new Matrix().translate(280, 200).appended(move.appended(turn));
    b.matrix = new Matrix().translate(280, 200).appended(move.prepended(turn));
  };
  return stage.dispose;
};

export default mount;
