// Gradient: a radial gradient with a highlight point that slides off-centre like a lit sphere
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Origin is the centre, destination the edge, and highlight where the first stop sits. Only radial gradients have it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const centre = new Point(280, 200);
  const ball = new Path.Circle({ center: centre, radius: 140 });
  const shine = new Point(-50, -60);
  const stops = [['#fff6d6', 0], ['#ff9a5a', 0.35], ['#c2306b', 0.75], ['#2a0f3f', 1]];
  const paint = (): void => {
    ball.fillColor = new Color({ gradient: { stops, radial: true }, origin: centre, destination: centre.add([140, 0]), highlight: centre.add(shine) });
  };
  paint();
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) shine.set(Math.cos(event.time * 1.3) * 80, Math.sin(event.time * 1.3) * 80);
    paint();
  };
  slider(stage, 'highlight x', -120, 120, 1, shine.x, (v) => (shine.x = v));
  slider(stage, 'highlight y', -120, 120, 1, shine.y, (v) => (shine.y = v));
  return stage.dispose;
};

export default mount;
