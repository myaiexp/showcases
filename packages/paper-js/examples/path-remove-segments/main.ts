// Removing segments: removeSegment(index), removeSegments(from, to) and Item#remove()
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each press removes more: one segment, then a range, then the path itself; then it starts over.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group } = paper;

  let path: paper.Path | null = null;
  const dots = new Group();
  const rebuild = (): void => {
    path?.remove();
    path = new Path({ strokeColor: '#ff6fb5', strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' });
    for (let i = 0; i < 9; i++) path.add([50 + i * 57, 200 + (i % 2 ? -85 : 85)]);
    path.smooth({ type: 'catmull-rom' });
  };
  const show = (): void => {
    dots.removeChildren();
    path?.segments.forEach((s) => dots.addChild(new Path.Circle({ center: s.point, radius: 8, fillColor: '#ffffff' })));
  };
  rebuild();
  show();

  let stepNo = 0;
  const step = (): void => {
    stepNo = (stepNo + 1) % 4;
    if (stepNo === 1 && path) path.removeSegment(2);
    else if (stepNo === 2 && path) path.removeSegments(3, 6);
    else if (stepNo === 3 && path) path.remove();
    else rebuild();
    show();
  };
  button(stage, 'Remove more', step);
  stage.every(1100, step);
  return stage.dispose;
};

export default mount;
