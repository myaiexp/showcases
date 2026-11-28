// Path#add appends segments, Path#insert places one between two others, removeSegments clears
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Four points are added at the end, then two more are inserted in between, then the path is emptied.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point } = paper;

  const path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round', strokeJoin: 'round' });
  const dots = new Group();
  let newest = -1;

  const steps: (() => void)[] = [
    () => path.add(new Point(70, 300)),
    () => path.add(new Point(190, 110)),
    () => path.add(new Point(350, 300)),
    () => path.add(new Point(490, 110)),
    // insert(index, point) places the segment at that index and pushes the rest along.
    () => (newest = path.insert(1, new Point(110, 190)).index),
    () => (newest = path.insert(3, new Point(280, 160)).index),
    () => undefined,
    () => path.removeSegments(),
  ];
  let step = 0;

  scope.view.onFrame = (event: { count: number }) => {
    if (event.count % 36 !== 0) return;
    newest = -1;
    steps[step++ % steps.length]!();
    if (newest < 0) newest = path.segments.length - 1;
    dots.removeChildren();
    path.segments.forEach((segment, i) => {
      dots.addChild(new Path.Circle({ center: segment.point, radius: i === newest ? 13 : 9, fillColor: i === newest ? '#ffc857' : '#ffffff' }));
    });
  };
  return stage.dispose;
};

export default mount;
