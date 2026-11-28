// Gradient: transforming an item transforms its gradient colour too, even for uneven scale and shear
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Both shapes get a Matrix through item.transform(). The radial gradient becomes an ellipse and the linear stripes keep running across the shape.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Matrix, Point } = paper;

  const radialStops = [['#fff3b0', 0], ['#ff6b81', 0.5], ['#2b1b5f', 1]];
  const linearStops = [['#6ee7ff', 0], ['#a78bfa', 0.5], ['#ff7ab6', 1]];
  let sx = 1;
  let skew = 0;
  const shapes: paper.Path[] = [];
  const build = (t: number): void => {
    for (const s of shapes.splice(0)) s.remove();
    const matrix = new Matrix().scale(sx, 1 / Math.max(sx, 0.2) ** 0.5).shear(skew, 0).rotate(t * 10, new Point(0, 0));
    const a = new Path.Circle({ center: [0, 0], radius: 60 });
    a.fillColor = new Color({ gradient: { stops: radialStops, radial: true }, origin: [0, 0], destination: [60, 0] });
    const b = new Path.Rectangle({ point: [-55, -55], size: [110, 110] });
    b.fillColor = new Color({ gradient: { stops: linearStops, radial: false }, origin: [-55, 0], destination: [55, 0] });
    for (const [item, cx] of [[a, 140], [b, 420]] as const) {
      item.transform(matrix);
      item.translate(new Point(cx, 200));
      shapes.push(item);
    }
  };
  build(0);
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) {
      sx = 1.1 + Math.sin(event.time) * 0.4;
      skew = Math.sin(event.time * 0.7) * 0.5;
    }
    build(event.time);
  };
  slider(stage, 'scale x', 0.3, 2.2, 0.05, sx, (v) => (sx = v));
  slider(stage, 'shear', -1, 1, 0.05, skew, (v) => (skew = v));
  return stage.dispose;
};

export default mount;
