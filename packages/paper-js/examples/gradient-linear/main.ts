// Gradient: a linear gradient colour runs from its origin to its destination, on fill and stroke
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'new Color({ gradient: { stops }, origin, destination }). The ends of the line are the first and last stop; beyond them the edge colours repeat.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const plate = new Path.Rectangle({ center: [280, 200], size: [400, 240], radius: 28, strokeWidth: 14 });
  let angle = 0;
  let span = 160;
  const stops = ['#ff5f6d', '#ffc371', '#7cf5c5', '#5b8cff', '#c77dff'];
  const paint = (): void => {
    const dir = new Point({ length: span, angle });
    const origin = plate.position.subtract(dir);
    const destination = plate.position.add(dir);
    plate.fillColor = new Color({ gradient: { stops, radial: false }, origin, destination });
    plate.strokeColor = new Color({ gradient: { stops: [...stops].reverse(), radial: false }, origin, destination });
  };
  paint();
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) angle = event.time * 40;
    paint();
  };
  slider(stage, 'angle', 0, 360, 1, 0, (v) => (angle = v), (v) => `${v}°`);
  slider(stage, 'length', 20, 300, 5, span, (v) => (span = v));
  return stage.dispose;
};

export default mount;
