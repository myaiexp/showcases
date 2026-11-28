// Stroke profile: getStrokeProfileAt reads the pen at any offset, drawn here as an ellipse
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The ellipse is the pen the profile gives at a moving offset: path.getStrokeProfileAt(offset) returns its width, aspect and angle (drawn 2.5 times as large).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const path = new Path({ strokeColor: new Color('#7cf0c5'), strokeWidth: 24, opacity: 0.55, strokeCap: 'round' });
  path.add([60, 280], [200, 90], [340, 300], [500, 120]);
  path.smooth();
  const len = path.length;
  path.strokeProfile = [
    stop({ offset: 0, width: 0.4, aspect: 1, angle: 0, smooth: true }),
    stop({ offset: len * 0.4, width: 1.5, aspect: 0.3, angle: 60, smooth: true }),
    stop({ offset: len * 0.75, width: 0.8, aspect: 0.6, angle: -40, smooth: true }),
    stop({ offset: len, width: 1.2, aspect: 0.15, angle: 120, smooth: true }),
  ];
  let pen: paper.Path | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const offset = (0.5 + Math.sin(event.time * 0.8) * 0.5) * len;
    const stop = path.getStrokeProfileAt(offset);
    const at = path.getPointAt(offset);
    pen?.remove();
    const w = (stop.width ?? 1) * path.strokeWidth * 2.5;
    pen = new Path.Ellipse({ center: at, size: [w, w * (stop.aspect ?? 1)], strokeColor: new Color('white'), strokeWidth: 2, fillColor: new Color(1, 1, 1, 0.25) });
    pen.rotate(stop.angle ?? 0, at);
  };
  return stage.dispose;
};

export default mount;
