// Gradient: GradientStop offsets and colours can be edited in place on a live gradient
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The bar and the disc share one Gradient. Moving gradient.stops[1].offset or adding a stop updates both.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point, GradientStop } = paper;

  const bar = new Path.Rectangle({ point: [60, 60], size: [440, 70], radius: 12 });
  const disc = new Path.Circle({ center: [280, 265], radius: 100 });
  bar.fillColor = new Color({ gradient: { stops: [['#ff5f6d', 0], ['#ffd36e', 0.5], ['#5b8cff', 1]], radial: false }, origin: bar.bounds.leftCenter, destination: bar.bounds.rightCenter });
  disc.fillColor = new Color(bar.fillColor.gradient, disc.position, disc.bounds.rightCenter);
  const gradient = bar.fillColor.gradient;
  const markers = gradient.stops.map(() => new Path({ strokeColor: new Color('white'), strokeWidth: 2 }));
  let manual: number | null = null;
  const sync = (): void => {
    while (markers.length < gradient.stops.length) markers.push(new Path());
    gradient.stops.forEach((stop, i) => {
      const x = bar.bounds.left + bar.bounds.width * stop.offset;
      markers[i]?.remove();
      markers[i] = new Path.Line({ from: new Point(x, 50), to: new Point(x, 140), strokeColor: new Color('white'), strokeWidth: 2 });
    });
  };
  scope.view.onFrame = (event: { time: number }) => {
    gradient.stops[1]!.offset = manual ?? 0.5 + Math.sin(event.time * 1.2) * 0.35;
    sync();
  };
  slider(stage, 'middle stop', 0.05, 0.95, 0.01, 0.5, (v) => (manual = v));
  button(stage, 'add a stop', () => {
    if (gradient.stops.length < 6) gradient.stops.push(new GradientStop(Color.random(), 0.9));
  });
  return stage.dispose;
};

export default mount;
