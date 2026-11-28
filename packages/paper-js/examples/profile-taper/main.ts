// Stroke profile: width stops along a path taper a stroke like a brush flick
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'path.strokeProfile = [{ offset, width }, …]: width is a factor of strokeWidth, offset a length along the path.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const stroke = new Path({ strokeColor: new Color('#ffb86b'), strokeWidth: 26, strokeCap: 'round', strokeJoin: 'round' });
  stroke.add([60, 300], [180, 90], [300, 310], [420, 100], [510, 260]);
  stroke.smooth();
  const len = stroke.length;
  let peak = 1.6;
  let auto = true;
  const apply = (p: number, swell: number): void => {
    stroke.strokeProfile = [
      stop({ offset: 0, width: 0.05, smooth: true }),
      stop({ offset: len * 0.3, width: p, smooth: true }),
      stop({ offset: len * (0.55 + swell), width: 0.3, smooth: true }),
      stop({ offset: len * 0.8, width: p * 0.8, smooth: true }),
      stop({ offset: len, width: 0.05, smooth: true }),
    ];
  };
  apply(peak, 0);
  scope.view.onFrame = (event: { time: number }) => {
    if (auto) apply(peak * (0.75 + Math.sin(event.time * 1.6) * 0.25), Math.sin(event.time * 0.8) * 0.1);
  };
  slider(stage, 'peak width', 0.2, 2.5, 0.05, peak, (v) => {
    peak = v;
    auto = false;
    apply(v, 0);
  });
  return stage.dispose;
};

export default mount;
