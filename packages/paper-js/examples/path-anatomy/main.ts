// Path anatomy: segments with point, handleIn and handleOut, drawn live on a smoothed path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each segment has a point (white), a handleIn (pink) and a handleOut (amber), both relative to the point.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point } = paper;

  const base = [[80, 290], [200, 110], [350, 300], [480, 130]].map(([x, y]) => new Point(x!, y!));
  const path = new Path({ segments: base, strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round' });
  const marks = new Group();
  let stretch = 1;

  scope.view.onFrame = (event: { time: number }) => {
    path.segments.forEach((segment, i) => {
      segment.point = base[i]!.add([Math.sin(event.time + i * 1.7) * 18, Math.cos(event.time * 1.2 + i) * 22]);
    });
    path.smooth();
    marks.removeChildren();
    for (const segment of path.segments) {
      // handleIn and handleOut are vectors from the segment point.
      const handleIn = segment.handleIn.multiply(stretch);
      const handleOut = segment.handleOut.multiply(stretch);
      segment.handleIn = handleIn;
      segment.handleOut = handleOut;
      marks.addChildren([
        new Path.Line({ from: segment.point.add(handleIn), to: segment.point.add(handleOut), strokeColor: '#566176', strokeWidth: 2 }),
        new Path.Circle({ center: segment.point.add(handleIn), radius: 6, fillColor: '#ff6fb5' }),
        new Path.Circle({ center: segment.point.add(handleOut), radius: 6, fillColor: '#ffc857' }),
        new Path.Circle({ center: segment.point, radius: 9, fillColor: '#ffffff' }),
      ]);
    }
  };
  slider(stage, 'handles', 0, 2, 0.05, stretch, (v) => (stretch = v), (v) => `×${v.toFixed(2)}`);
  return stage.dispose;
};

export default mount;
