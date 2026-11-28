// Curve: splitAt cuts a path at an offset into two paths, which the example pulls apart
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'clone.splitAt(offset) leaves the first part in the clone and returns the rest as a new path.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group, Point } = paper;

  const source = new Path({ strokeWidth: 8, strokeCap: 'round', insert: false });
  source.add([40, 280], [140, 90], [260, 300], [380, 100], [520, 250]);
  source.smooth();
  const out = new Group();
  const draw = (fraction: number, gap: number): void => {
    out.removeChildren();
    const first = source.clone({ insert: false });
    const offset = fraction * source.length;
    const rest = first.splitAt(offset) as paper.Path | null;
    const at = source.getPointAt(offset);
    first.strokeColor = new Color('#7cf0c5');
    out.addChild(first);
    if (rest) {
      rest.strokeColor = new Color('#ff8fb1');
      rest.strokeWidth = 8;
      rest.strokeCap = 'round';
      rest.translate(new Point(gap, -gap * 0.5));
      out.addChild(rest);
    }
    out.addChild(new Path.Circle({ center: at, radius: 5, fillColor: new Color('white') }));
  };
  let fraction = 0.5;
  let gap = 14;
  draw(fraction, gap);
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (stage.preview && event.count % 3 === 0) draw(0.5 + Math.sin(event.time * 0.9) * 0.4, 10 + Math.sin(event.time * 2) * 6);
  };
  slider(stage, 'offset', 0.05, 0.95, 0.01, fraction, (v) => draw((fraction = v), gap));
  slider(stage, 'gap', 0, 50, 1, gap, (v) => draw(fraction, (gap = v)));
  return stage.dispose;
};

export default mount;
