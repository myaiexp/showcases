// Path#closed: an open path becomes a closed shape and a fill appears
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Closing adds the curve from the last segment back to the first; open paths fill but do not outline it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const path = new Path({
    segments: [[180, 110], [390, 130], [430, 270], [270, 300], [140, 230]],
    strokeColor: new Color('#5ad1ff'),
    strokeWidth: 6,
    strokeJoin: 'round',
    strokeCap: 'round',
    fillColor: new Color(0.35, 0.82, 1, 0.22),
  });
  const boxes = [checkbox(stage, 'closed', false, (v) => (path.closed = v))];

  // The path flips on its own so a card shows both states.
  let open = true;
  stage.every(1600, () => {
    open = !open;
    path.closed = !open;
    if (boxes[0]) boxes[0].checked = path.closed;
  });
  scope.view.onFrame = (event: { time: number }) => {
    path.strokeColor!.hue = 190 + Math.sin(event.time) * 20;
    path.rotate(0.2);
  };
  return stage.dispose;
};

export default mount;
